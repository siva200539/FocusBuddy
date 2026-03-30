// =====================================================
//  Second Brain — Example Node.js / Express Backend
//  Install: npm install express mongoose cors dotenv
//  Run:     node server.js
// =====================================================

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/second-brain";

// ── Middleware ──
app.use(cors());
app.use(express.json());

// ── MongoDB Connection ──
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✓ MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

// ── Note Schema ──
const noteSchema = new mongoose.Schema(
  {
    title:   { type: String, required: true, trim: true },
    content: { type: String, required: true },
    tags:    { type: [String], default: [] },
  },
  { timestamps: true }   // adds createdAt and updatedAt automatically
);

const Note = mongoose.model("Note", noteSchema);

// ── Routes ──

// GET /api/notes — return all notes, newest first
app.get("/api/notes", async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/notes — create a new note
app.post("/api/notes", async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const note = new Note({ title, content, tags });
    const saved = await note.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: "Validation error", error: err.message });
  }
});

// PUT /api/notes/:id — update an existing note
app.put("/api/notes/:id", async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const updated = await Note.findByIdAndUpdate(
      req.params.id,
      { title, content, tags },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Note not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: "Update failed", error: err.message });
  }
});

// DELETE /api/notes/:id — delete a note
app.delete("/api/notes/:id", async (req, res) => {
  try {
    const deleted = await Note.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: "Delete failed", error: err.message });
  }
});

// ── Start Server ──
app.listen(PORT, () => {
  console.log(`✓ Server running at http://localhost:${PORT}`);
});