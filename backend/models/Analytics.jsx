/**
 * Analytics Model - Daily snapshots
 */

const mongoose = require("mongoose");

const analyticsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: { type: Date, required: true },
    // ── Daily Metrics ──────────────────────────────────────────────────────────
    tasksCompleted: { type: Number, default: 0 },
    tasksCreated: { type: Number, default: 0 },
    habitsCompleted: { type: Number, default: 0 },
    totalHabits: { type: Number, default: 0 },
    focusMinutes: { type: Number, default: 0 }, // Total focus time
    pomodorosCompleted: { type: Number, default: 0 },
    pointsEarned: { type: Number, default: 0 },
    productivityScore: { type: Number, default: 0, min: 0, max: 100 },
    // ── Focus Sessions ─────────────────────────────────────────────────────────
    focusSessions: [
      {
        startTime: Date,
        endTime: Date,
        duration: Number, // minutes
        taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
        completed: Boolean,
      },
    ],
    mood: {
      type: String,
      enum: ["great", "good", "okay", "bad", "terrible"],
    },
    notes: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);

// Compound index for efficient user+date queries
analyticsSchema.index({ user: 1, date: -1 }, { unique: true });

// Calculate productivity score
analyticsSchema.methods.calculateScore = function () {
  const taskScore = Math.min(this.tasksCompleted * 20, 40);
  const habitScore = this.totalHabits
    ? Math.round((this.habitsCompleted / this.totalHabits) * 30)
    : 0;
  const focusScore = Math.min(Math.round(this.focusMinutes / 2), 30);
  this.productivityScore = taskScore + habitScore + focusScore;
  return this.productivityScore;
};

module.exports = mongoose.model("Analytics", analyticsSchema);
