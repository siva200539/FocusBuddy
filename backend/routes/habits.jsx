/**
 * Habit Routes - Full CRUD + completion tracking
 */

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Habit = require("../models/Habit");
const User = require("../models/User");
const Notification = require("../models/Notification");

// ── GET all habits ────────────────────────────────────────────────────────────
router.get("/", auth, async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.userId, isActive: true }).sort({ createdAt: -1 });

    // Annotate each with today's completion status
    const today = new Date().toDateString();
    const annotated = habits.map((h) => ({
      ...h.toObject(),
      completedToday: h.completions.some(
        (c) => new Date(c.date).toDateString() === today
      ),
      completionRate: h.getCompletionRate(30),
    }));

    res.json({ habits: annotated });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch habits" });
  }
});

// ── POST create habit ─────────────────────────────────────────────────────────
router.post("/", auth, async (req, res) => {
  try {
    const habit = await Habit.create({ ...req.body, user: req.userId });
    req.app.get("io").to(`user_${req.userId}`).emit("habit_created", habit);
    res.status(201).json({ habit });
  } catch (err) {
    res.status(500).json({ error: "Failed to create habit" });
  }
});

// ── PUT update habit ──────────────────────────────────────────────────────────
router.put("/:id", auth, async (req, res) => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true }
    );
    if (!habit) return res.status(404).json({ error: "Habit not found" });
    res.json({ habit });
  } catch (err) {
    res.status(500).json({ error: "Failed to update habit" });
  }
});

// ── DELETE habit ──────────────────────────────────────────────────────────────
router.delete("/:id", auth, async (req, res) => {
  try {
    await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { isActive: false }
    );
    res.json({ message: "Habit archived" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete habit" });
  }
});

// ── POST complete habit for today ─────────────────────────────────────────────
router.post("/:id/complete", auth, async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.userId });
    if (!habit) return res.status(404).json({ error: "Habit not found" });

    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const todayStr = today.toDateString();

    // Check if already done today
    const alreadyDone = habit.completions.some(
      (c) => new Date(c.date).toDateString() === todayStr
    );

    if (alreadyDone) {
      // Undo completion
      habit.completions = habit.completions.filter(
        (c) => new Date(c.date).toDateString() !== todayStr
      );
      habit.totalCompletions = Math.max(0, habit.totalCompletions - 1);
      await recalculateStreak(habit);
      await habit.save();

      req.app.get("io").to(`user_${req.userId}`).emit("habit_updated", {
        habitId: habit._id,
        completedToday: false,
        streak: habit.currentStreak,
      });

      return res.json({ habit, completedToday: false, message: "Habit unmarked" });
    }

    // Add completion
    habit.completions.push({ date: today, note: req.body.note });
    habit.totalCompletions += 1;
    await recalculateStreak(habit);
    await habit.save();

    // Award points
    const user = await User.findById(req.userId);
    user.points += habit.points;
    user.level = user.calculateLevel();
    user.updateStreak();
    await user.save();

    // Milestone notifications
    if (habit.currentStreak === 7) {
      await Notification.create({
        user: req.userId,
        title: "🔥 7-Day Streak!",
        message: `"${habit.name}" - 7 days in a row! Keep it up!`,
        type: "achievement",
      });
    } else if (habit.currentStreak === 30) {
      await Notification.create({
        user: req.userId,
        title: "🏆 30-Day Streak!",
        message: `"${habit.name}" - A whole month! You're incredible!`,
        type: "achievement",
      });
    }

    req.app.get("io").to(`user_${req.userId}`).emit("habit_updated", {
      habitId: habit._id,
      completedToday: true,
      streak: habit.currentStreak,
      points: user.points,
      level: user.level,
    });

    res.json({ habit, completedToday: true, message: "Habit completed! 🎉" });
  } catch (err) {
    console.error("Habit complete error:", err);
    res.status(500).json({ error: "Failed to complete habit" });
  }
});

// ── Helper: recalculate streak ────────────────────────────────────────────────
async function recalculateStreak(habit) {
  const sortedDates = habit.completions
    .map((c) => new Date(c.date).toDateString())
    .sort((a, b) => new Date(b) - new Date(a));

  let streak = 0;
  let checkDate = new Date();

  for (let i = 0; i < 365; i++) {
    const dateStr = checkDate.toDateString();
    if (sortedDates.includes(dateStr)) {
      streak++;
      checkDate = new Date(checkDate.getTime() - 86400000);
    } else if (i === 0) {
      // Today not completed, check yesterday
      checkDate = new Date(checkDate.getTime() - 86400000);
    } else {
      break;
    }
  }

  habit.currentStreak = streak;
  if (streak > habit.longestStreak) {
    habit.longestStreak = streak;
  }
}

module.exports = router;
