const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema({
  title: { type: String },
  description: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const notesSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  notes: [noteSchema],
});

module.exports = mongoose.model("Notes", notesSchema);