/**
 * Task Model
 */

const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: 200,
    },
    description: { type: String, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ["todo", "in_progress", "completed"],
      default: "todo",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    category: { type: String, default: "General", trim: true },
    dueDate: { type: Date },
    completedAt: { type: Date },
    estimatedPomodoros: { type: Number, default: 1, min: 1, max: 20 },
    completedPomodoros: { type: Number, default: 0 },
    tags: [{ type: String, trim: true }],
    aiSuggested: { type: Boolean, default: false },
    points: { type: Number, default: 10 }, // Points awarded on completion
    order: { type: Number, default: 0 }, // For drag-and-drop ordering
  },
  { timestamps: true }
);

// Index for faster queries
taskSchema.index({ user: 1, status: 1, createdAt: -1 });
taskSchema.index({ user: 1, dueDate: 1 });

module.exports = mongoose.model("Task", taskSchema);
