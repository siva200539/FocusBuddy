/**
 * Analytics Routes
 */

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Analytics = require("../models/Analytics");
const Task = require("../models/Task");
const Habit = require("../models/Habit");
const User = require("../models/User");

// ── GET dashboard summary ─────────────────────────────────────────────────────
router.get("/summary", auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Last 7 days data
    const last7 = new Date(today.getTime() - 6 * 86400000);
    const dailyData = await Analytics.find({
      user: req.userId,
      date: { $gte: last7 },
    }).sort({ date: 1 });

    // Today's tasks
    const todayTasks = await Task.find({
      user: req.userId,
      createdAt: { $gte: today },
    });

    const completedToday = todayTasks.filter((t) => t.status === "completed").length;

    // Habit completion today
    const habits = await Habit.find({ user: req.userId, isActive: true });
    const completedHabitsToday = habits.filter((h) =>
      h.completions.some((c) => new Date(c.date).toDateString() === today.toDateString())
    ).length;

    // User stats
    const user = await User.findById(req.userId);

    res.json({
      user: {
        points: user.points,
        level: user.level,
        streak: user.streak,
        longestStreak: user.longestStreak,
        badges: user.badges,
      },
      today: {
        tasksCompleted: completedToday,
        totalTasks: todayTasks.length,
        habitsCompleted: completedHabitsToday,
        totalHabits: habits.length,
      },
      weeklyData: dailyData,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

// ── GET productivity chart data (30 days) ─────────────────────────────────────
router.get("/productivity", auth, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date(Date.now() - days * 86400000);

    const data = await Analytics.find({
      user: req.userId,
      date: { $gte: startDate },
    }).sort({ date: 1 });

    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch productivity data" });
  }
});

// ── POST log focus session ────────────────────────────────────────────────────
router.post("/focus-session", auth, async (req, res) => {
  try {
    const { duration, taskId } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await Analytics.findOneAndUpdate(
      { user: req.userId, date: today },
      {
        $inc: {
          focusMinutes: duration,
          pomodorosCompleted: 1,
        },
        $push: {
          focusSessions: {
            startTime: new Date(Date.now() - duration * 60000),
            endTime: new Date(),
            duration,
            taskId,
            completed: true,
          },
        },
      },
      { upsert: true, new: true }
    );

    res.json({ message: "Focus session logged" });
  } catch (err) {
    res.status(500).json({ error: "Failed to log session" });
  }
});

module.exports = router;
