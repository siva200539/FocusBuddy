/**
 * Task Routes - Full CRUD + real-time emit
 */

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Task = require("../models/Task");
const User = require("../models/User");
const Analytics = require("../models/Analytics");
const Notification = require("../models/Notification");

// ── GET all tasks ─────────────────────────────────────────────────────────────
router.get("/", auth, async (req, res) => {
  try {
    const { status, priority, category } = req.query;
    const filter = { user: req.userId };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    const tasks = await Task.find(filter).sort({ order: 1, createdAt: -1 });
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// ── POST create task ──────────────────────────────────────────────────────────
router.post("/", auth, async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, user: req.userId });

    // Real-time emit
    req.app.get("io").to(`user_${req.userId}`).emit("task_created", task);

    res.status(201).json({ task });
  } catch (err) {
    res.status(500).json({ error: "Failed to create task" });
  }
});

// ── PUT update task ───────────────────────────────────────────────────────────
router.put("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ error: "Task not found" });

    const wasCompleted = task.status === "completed";
    const isNowCompleted = req.body.status === "completed";

    Object.assign(task, req.body);

    // Handle completion logic
    if (!wasCompleted && isNowCompleted) {
      task.completedAt = new Date();

      // Award points
      const user = await User.findById(req.userId);
      user.points += task.points;
      user.level = user.calculateLevel();
      user.updateStreak();
      await user.save();

      // Update analytics
      await updateDailyAnalytics(req.userId, { tasksCompleted: 1, pointsEarned: task.points });

      // Create notification
      await Notification.create({
        user: req.userId,
        title: "Task Complete! 🎉",
        message: `"${task.title}" done! +${task.points} points`,
        type: "task",
      });

      // Emit gamification update
      req.app.get("io").to(`user_${req.userId}`).emit("points_updated", {
        points: user.points,
        level: user.level,
        streak: user.streak,
      });
    }

    await task.save();
    req.app.get("io").to(`user_${req.userId}`).emit("task_updated", task);

    res.json({ task });
  } catch (err) {
    res.status(500).json({ error: "Failed to update task" });
  }
});

// ── DELETE task ───────────────────────────────────────────────────────────────
router.delete("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ error: "Task not found" });

    req.app.get("io").to(`user_${req.userId}`).emit("task_deleted", { id: req.params.id });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete task" });
  }
});

// ── POST log pomodoro session ─────────────────────────────────────────────────
router.post("/:id/pomodoro", auth, async (req, res) => {
  try {
    const { duration, completed } = req.body;
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ error: "Task not found" });

    if (completed) {
      task.completedPomodoros += 1;
      await task.save();

      await updateDailyAnalytics(req.userId, {
        focusMinutes: duration || 25,
        pomodorosCompleted: 1,
      });

      // Bonus points for focus
      const user = await User.findById(req.userId);
      user.points += 5;
      await user.save();
    }

    res.json({ task, message: "Session logged" });
  } catch (err) {
    res.status(500).json({ error: "Failed to log pomodoro" });
  }
});

// ── Helper: update daily analytics snapshot ───────────────────────────────────
async function updateDailyAnalytics(userId, increments) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await Analytics.findOneAndUpdate(
    { user: userId, date: today },
    { $inc: increments },
    { upsert: true, new: true }
  );
}

module.exports = router;
