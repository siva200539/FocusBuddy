/**
 * Habit Model
 */

const mongoose = require("mongoose");

const completionSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  note: { type: String, trim: true },
  value: { type: Number, default: 1 }, // For quantitative habits
});

const habitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Habit name is required"],
      trim: true,
      maxlength: 100,
    },
    description: { type: String, trim: true, maxlength: 500 },
    icon: { type: String, default: "⭐" },
    color: { type: String, default: "#6C63FF" },
    frequency: {
      type: String,
      enum: ["daily", "weekly", "custom"],
      default: "daily",
    },
    targetDays: [
      {
        type: Number,
        min: 0,
        max: 6,
      },
    ], // 0=Sun, 1=Mon... for weekly/custom
    targetCount: { type: Number, default: 1 }, // Times per day
    category: {
      type: String,
      enum: ["health", "learning", "productivity", "mindfulness", "fitness", "other"],
      default: "other",
    },
    // ── Streak Tracking ────────────────────────────────────────────────────────
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    totalCompletions: { type: Number, default: 0 },
    completions: [completionSchema],
    // ── Reminder ──────────────────────────────────────────────────────────────
    reminderTime: { type: String }, // "08:00"
    isActive: { type: Boolean, default: true },
    points: { type: Number, default: 5 }, // Points per completion
  },
  { timestamps: true }
);

// Check if habit was completed today
habitSchema.methods.isCompletedToday = function () {
  const today = new Date().toDateString();
  return this.completions.some(
    (c) => new Date(c.date).toDateString() === today
  );
};

// Get completion rate for last N days
habitSchema.methods.getCompletionRate = function (days = 30) {
  const startDate = new Date(Date.now() - days * 86400000);
  const recent = this.completions.filter((c) => new Date(c.date) >= startDate);
  return Math.round((recent.length / days) * 100);
};

habitSchema.index({ user: 1, isActive: 1 });

module.exports = mongoose.model("Habit", habitSchema);
