const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken")
const dotenv = require("dotenv");
const cors = require("cors");
const User = require("./models/User");
const Notes = require("./models/Notes")
const bcrypt = require("bcryptjs")
const nodemailer = require("nodemailer")
const crypto = require("crypto")
const passport = require("passport")
const session = require("express-session")
const GoogleStrategy = require('passport-google-oauth20').Strategy;

dotenv.config();
const app = express();
const jwt_secret = process.env.JWT_SECRET

app.use(express.json());
app.use(cors());

// Session middleware for Passport
app.use(session({
   secret: process.env.SECRET, // Replace with a secure secret
   resave: false,
   saveUninitialized: false
}));

// Initialize Passport.js
app.use(passport.initialize());
app.use(passport.session());

// Connect to MongoDB
mongoose
   .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
   .then(() => console.log("MongoDB connected"))
   .catch((err) => console.log(err));

// Middleware to Protect Routes
const verifyToken = (req, res, next) => {
   const authHeader = req.headers["authorization"];
   if (!authHeader) return res.status(403).json({ error: "Access denied, no token provided" });

   const token = authHeader.split(" ")[1]; // Extract token from "Bearer <token>"
   if (!token) return res.status(403).json({ error: "Access denied, no token provided" });

   try {
      const decoded = jwt.verify(token, jwt_secret);
      req.user = decoded;
      next();
   } catch (err) {
      res.status(401).json({ error: "Invalid token" });
   }
};

// ================= GOOGLE OAUTH =====================
// Passport Strategy: Google OAuth 2.0
passport.use(new GoogleStrategy({
   clientID: process.env.GOOGLE_CLIENT_ID,
   clientSecret: process.env.GOOGLE_CLIENT_SECRET,
   callbackURL: "http://localhost:5000/auth/google/callback" // Redirect URL after successful login
}, async (accessToken, refreshToken, profile, done) => {
   try {
      let user = await User.findOne({ googleId: profile.id });

      if (!user) {
         // If user doesn't exist, create a new one
         user = new User({
            googleId: profile.id,
            username: profile.displayName,
            email: profile.emails[0].value,
         });
         await user.save();
      }

      return done(null, user);
   } catch (err) {
      return done(err, null);
   }
}));

// Serialize user to save into session
passport.serializeUser((user, done) => {
   done(null, user.id);
});

// Deserialize user to retrieve data from session
// passport.deserializeUser((id, done) => {
//    User.findById(id, (err, user) => {
//       done(err, user);
//    });
// });
passport.deserializeUser(async (id, done) => {
   try {
      const user = await User.findById(id);
      done(null, user);
   } catch (err) {
      done(err, null);
   }
});

// Google Auth Routes
app.get("/auth/google",
   passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get("/auth/google/callback",
   passport.authenticate("google", { failureRedirect: "/login" }),
   (req, res) => {
      // Generate JWT token upon successful Google login
      const token = jwt.sign({ id: req.user._id }, jwt_secret, { expiresIn: "1h" });
      // Send token back as JSON
      res.send(`
         <script>
            window.opener.postMessage({ token: '${token}' }, "http://localhost:3000");
            window.close();
         </script>
      `);
   }
);

// Sample Protected Route
app.get("/protected", verifyToken, (req, res) => {
   res.json({ message: "You are authorized", user: req.user });
});

// ============================ ROUTES =============================


// ====================== REGISTER A NEW USER ===========================
app.post("/register", async (req, res) => {
   const {
      username,
      email,
      password } = req.body;

   try {
      // Check if a user with the same email already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
         return res.status(400).json({
            error: "User already has an account. Please log in instead."
         });
      }

      // Hash the password and create a new user
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const user = new User({
         username,
         email,
         password: hashedPassword,
      });
      await user.save();
      // Generate JWT Token
      const token = jwt.sign({ id: user._id }, jwt_secret, { expiresIn: "1h" });

      res.status(201).json({ message: "User registered successfully!", token });
   } catch (err) {
      res.status(500).json({ error: "Error registering user" });
   }
});

// ======================== LOGIN AN EXISTING USER ===========================
app.post("/login", async (req, res) => {
   const { email, password, rememberMe } = req.body;

   try {
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ error: "User not found" });

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) return res.status(401).json({ error: "Invalid credentials" });

      // Extend token expiry if Remember Me is checked
      const expiresIn = rememberMe ? "7d" : "1h"; // 7 days if rememberMe else 1 hour

      // Generate JWT Token
      const token = jwt.sign({ id: user._id }, jwt_secret, { expiresIn });

      res.json({ message: "Login successful!", token });
   } catch (err) {
      res.status(500).json({ error: "Error logging in" });
   }
});

// =========== CHECK IF THE USER HAS A PASSWORD OR NOT (IF IT IS LOGGED IN BY GOOGLE OAUTH) ==============
app.get("/api/user/profile", verifyToken, async (req, res) => {
   try {
      const user = await User.findById(req.user.id).select("password");
      res.json({ password: !!user.password }); // Return whether password exists
   } catch (err) {
      res.status(500).json({ error: "Error fetching user profile" });
   }
});

// ============ SET PASSWORD IF IT HAS NO PASSWORD (IF LOGGED IN BY GOOGLE OAUTH) ==================
app.put("/api/user/setPassword", verifyToken, async (req, res) => {
   const { password } = req.body;
   if (!password) return res.status(400).json({ error: "Password is required" });

   try {
      const hashedPassword = await bcrypt.hash(password, 10);
      await User.findByIdAndUpdate(req.user.id, { password: hashedPassword });
      res.json({ message: "Password set successfully!" });
   } catch (err) {
      res.status(500).json({ error: "Failed to set password." });
   }
});

// ==================== FETCH USER DETAILS ===========================
app.get("/api/user", verifyToken, async (req, res) => {
   try {
      const user = await User.findById(req.user.id).select("username email"); // Fetch username and email
      if (!user) return res.status(404).json({ error: "User not found" });

      res.json(user);
   } catch (err) {
      if (err.name === "CastError") {
         return res.status(400).json({ error: "Invalid user ID" });
      }
      res.status(500).json({ error: "Error fetching user data" });
   }
});

// ========================= NOTES ROUTES ==============================

// ========================= SAVE NOTES ====================
app.post("/savenotes", verifyToken, async (req, res) => {
   const { title, description } = req.body;

   if (!description) {
      return res.status(400).json({ error: "Description is required" });
   }

   try {
      // Find the user's notes document or create one if it doesn't exist
      let userNotes = await Notes.findOne({ username: req.user.id });
      if (!userNotes) {
         userNotes = new Notes({ username: req.user.id, notes: [] });
      }

      // Add new note
      userNotes.notes.push({
         title,
         description,
         createdAt: new Date(), // This will explicitly set the date (optional since default is set)
      });
      await userNotes.save();

      res.status(201).json({ message: "Note saved successfully!", notes: userNotes.notes });
   } catch (err) {
      res.status(500).json({ error: "Error saving note" });
   }
});

// ========================= EDIT A NOTE =======================
app.put("/editnote/:noteId", verifyToken, async (req, res) => {
   const { noteId } = req.params;
   const { title, description, createdAt } = req.body;

   try {
      const userNotes = await Notes.findOne({ username: req.user.id });
      if (!userNotes) return res.status(404).json({ error: "No notes found for this user" });

      const note = userNotes.notes.id(noteId);
      if (!note) return res.status(404).json({ error: "Note not found" });

      if (description) note.description = description;
      if (title) {
         if (title[0] == "*") {
            note.title = title
         } else {
            note.title = "*" + title;
         }
      }

      if (createdAt) note.createdAt = Date.now

      await userNotes.save();
      res.json({ message: "Note updated successfully!", notes: userNotes.notes });
   } catch (err) {
      res.status(500).json({ error: "Error updating note" });
   }
});

// ======================= DELETE A NOTE ==========================
app.delete("/deletenote/:noteId", verifyToken, async (req, res) => {
   const { noteId } = req.params; // Extract note ID from URL parameters

   try {
      // Find the user's notes
      const userNotes = await Notes.findOne({ username: req.user.id });
      if (!userNotes) {
         return res.status(404).json({ error: "No notes found for this user" });
      }

      // Filter out the note to be deleted
      const filteredNotes = userNotes.notes.filter(note => note._id.toString() !== noteId);

      // Check if any note was removed
      if (filteredNotes.length === userNotes.notes.length) {
         return res.status(404).json({ error: "Note not found" });
      }

      // Update the user's notes and save
      userNotes.notes = filteredNotes;
      await userNotes.save();

      res.json({ message: "Note deleted successfully!", notes: userNotes.notes });
   } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Error deleting note" });
   }
});

// ====================== SEARCH THROUGH NOTES ============================
// app.get("/searchnotes", verifyToken, async (req, res) => {
//    const { query } = req.query; // Get the search query string from request query params

//    if (!query) {
//       return res.status(400).json({ error: "Search query is required" });
//    }

//    try {
//       // Find the user's notes document
//       const userNotes = await Notes.findOne({ username: req.user.id });

//       if (!userNotes || userNotes.notes.length === 0) {
//          return res.status(404).json({ error: "No notes found" });
//       }

//       // Filter and sort notes based on the search query
//       const matchedNotes = userNotes.notes
//          .filter(note => {
//             // Convert createdAt to a localized date string
//             const noteDate = new Date(note.createdAt).toLocaleDateString().toLowerCase();

//             // Check if query matches title, description, or date
//             return (
//                note.title.toLowerCase().includes(query.toLowerCase()) ||
//                note.description.toLowerCase().includes(query.toLowerCase()) ||
//                noteDate.includes(query.toLowerCase()) // Check if the query matches the formatted date
//             );
//          })
//          .sort((a, b) => {
//             // Sort by the number of matches in title/description
//             const aMatchCount = (a.title.match(new RegExp(query, "gi")) || []).length + 
//                                 (a.description.match(new RegExp(query, "gi")) || []).length;
//             const bMatchCount = (b.title.match(new RegExp(query, "gi")) || []).length +
//                                 (b.description.match(new RegExp(query, "gi")) || []).length;

//             return bMatchCount - aMatchCount; // Higher matches come first
//          });

//       if (matchedNotes.length === 0) {
//          return res.status(404).json({ error: "No matching notes found" });
//       }

//       res.json(matchedNotes);
//    } catch (error) {
//       console.error("Error searching notes:", error);
//       res.status(500).json({ error: "Error searching notes" });
//    }
// });

// ===================== FETCH USER NOTES ======================
app.get("/getnotes", verifyToken, async (req, res) => {
   try {
      const userNotes = await Notes.findOne({ username: req.user.id });
      if (!userNotes) {
         return res.status(404).json({ error: "No notes found" });
      }
      const sortedNotes = userNotes.notes
         .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // Sort in descending order

      res.json(sortedNotes);
   } catch (err) {
      res.status(500).json({ error: "Error fetching notes" });
   }
});

// ===================== FETCH SORTED USER NOTES 5 AT A TIME ========================
app.get("/fetchsortednotes", verifyToken, async (req, res) => {
   try {
      const notes = await Notes.findOne({ username: req.user.id });
      if (!notes) return res.status(404).json({ message: "No notes found" });

      // Sort notes by createdAt (newest first) and limit to 5
      const sortedNotes = notes.notes
         .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) // Sort in descending order
         .slice(0, 5); // Limit to the first 5 notes

      res.json(sortedNotes);
   } catch (error) {
      res.status(500).json({ error: "Error fetching notes" });
   }
});

// =============== SEND OTP ON FORGOT PASSWORD ========================
app.post("/forgot-password", async (req, res) => {
   const { email } = req.body;

   try {
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ error: "User not found" });

      // Generate OTP
      const otp = crypto.randomInt(100000, 999999).toString();
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // Expires in 10 mins

      // Save OTP to user document
      user.otp = otp;
      user.otpExpires = otpExpires;
      await user.save();

      // Send Email
      const transporter = nodemailer.createTransport({
         service: "Gmail",
         auth: {
            user: process.env.EMAIL, // Your email
            pass: process.env.EMAIL_PASSWORD, // Your email password
         },
      });

      await transporter.sendMail({
         from: '"NoteSpace" <noreply@example.com>',
         to: email,
         subject: "Password Reset OTP",
         text: `Your OTP is ${otp}. It will expire in 10 minutes.`,
      });

      res.json({ message: "OTP sent to your email" });
   } catch (error) {
      res.status(500).json({ error: "Error sending OTP" });
   }
});

// ================== RESET PASSWORD ====================
app.post("/reset-password", async (req, res) => {
   const { email, otp, newPassword } = req.body;

   try {
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ error: "User not found" });

      // Check OTP and expiration
      if (user.otp !== otp || new Date() > user.otpExpires) {
         return res.status(400).json({ error: "Invalid or expired OTP" });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password and clear OTP fields
      user.password = hashedPassword;
      user.otp = undefined;
      user.otpExpires = undefined;

      await user.save();

      res.json({ message: "Password reset successful" });
   } catch (error) {
      res.status(500).json({ error: "Error resetting password" });
   }
});

// =================== UPDATE USER PROFILE(username and email) WITH PASSWORD VALIDATION ======================
app.put("/api/user/update", verifyToken, async (req, res) => {
   const { username, email, password } = req.body;

   try {
      // Find the user by ID
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: "User not found" });

      // Verify the password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
         return res.status(401).json({ error: "Invalid password" });
      }

      // Update user fields
      if (username) user.username = username;
      if (email) user.email = email;

      // Save updated user data
      await user.save();

      res.json({
         message: "Profile updated successfully!",
         user: { username: user.username, email: user.email },
      });
   } catch (err) {
      console.error("Error updating profile:", err);
      res.status(500).json({ error: "Error updating profile" });
   }
});

// ================= UPDATE USER WITH PASSWORD VALIDATION =========================
app.put("/api/user/updatePassword", verifyToken, async (req, res) => {
   const { currentPassword, newPassword } = req.body;

   try {
      // Find the user by ID
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: "User not found" });

      // Verify the password
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      console.log(currentPassword)
      console.log(user.password)
      if (!isPasswordValid) {
         return res.status(401).json({ error: "Invalid password" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update user fields
      if (newPassword) user.password = hashedPassword;

      // Save updated user data
      await user.save();

      res.json({
         message: "Password updated successfully!",
      });
   } catch (err) {
      console.error("Error updating password:", err);
      res.status(500).json({ error: "Error updating Password " });
   }
});

// ==================== DELETE USER ACCOUNT & RELATED NOTES ==============================
app.delete("/api/user/delete", verifyToken, async (req, res) => {
   const { currentPassword } = req.body;

   try {
      // Find the user by ID
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: "User not found" });

      // Verify the current password
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) {
         return res.status(401).json({ error: "Invalid password" });
      }
      
      // Delete the user's notes
      await Notes.findOneAndDelete({ username: req.user.id }); // Ensure `username` matches

      // Delete the user account
      await User.findByIdAndDelete(req.user.id);

      res.json({ message: "Your account has been successfully deleted." });
   } catch (err) {
      console.error("Error deleting account:", err);
      res.status(500).json({ error: "Error deleting account" });
   }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
