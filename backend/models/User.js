const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String}, 
  googleId: { type: String, unique: true }, // To identify Google OAuth users
  otp: { type: String }, // OTP Code
  otpExpires: { type: Date } // OTP Expiry Time
});

module.exports = mongoose.model("User", userSchema);
