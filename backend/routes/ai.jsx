/**
 * AI Routes - Task suggestions, chat, productivity tips
 * Uses OpenAI API with graceful fallback
 */

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Task = require("../models/Task");
const Habit = require("../models/Habit");

// ── Fallback AI responses (when no API key) ───────────────────────────────────
const FALLBACK_SUGGESTIONS = [
  "Break large tasks into smaller 25-minute Pomodoro chunks for better focus.",
  "Start your day with your most important task (MIT) to build momentum.",
  "Schedule deep work in the morning when willpower is highest.",
  "Use the 2-minute rule: if it takes less than 2 minutes, do it now.",
  "Batch similar tasks together to minimize context switching.",
  "Take a 5-minute walk between Pomodoro sessions to reset your focus.",
  "Review your habit streak daily to stay motivated and accountable.",
  "Plan tomorrow's top 3 tasks before you end today.",
  "Turn off notifications during focus sessions for maximum productivity.",
  "Celebrate small wins — they fuel long-term motivation and habit formation.",
];

// ── POST /api/ai/suggestions ──────────────────────────────────────────────────
router.post("/suggestions", auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.userId, status: { $ne: "completed" } }).limit(10);
    const habits = await Habit.find({ user: req.userId, isActive: true }).limit(5);

    let suggestions;

    // Try OpenAI if key exists
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "your_openai_api_key_here") {
      const { OpenAI } = require("openai");
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const taskList = tasks.map((t) => `- ${t.title} (${t.priority})`).join("\n");
      const habitList = habits.map((h) => `- ${h.name} (${h.currentStreak} day streak)`).join("\n");

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "You are FocusBuddy AI, a productivity coach. Give 3 concise, actionable suggestions based on the user's current tasks and habits. Be motivating and practical. Format as a JSON array of strings.",
          },
          {
            role: "user",
            content: `My tasks:\n${taskList}\n\nMy habits:\n${habitList}\n\nGive me 3 specific productivity suggestions.`,
          },
        ],
        max_tokens: 300,
      });

      const text = completion.choices[0].message.content;
      try {
        suggestions = JSON.parse(text);
      } catch {
        suggestions = [text];
      }
    } else {
      // Use fallback suggestions
      suggestions = FALLBACK_SUGGESTIONS.sort(() => Math.random() - 0.5).slice(0, 3);
    }

    res.json({ suggestions });
  } catch (err) {
    console.error("AI suggestions error:", err);
    // Always return something useful
    const fallback = FALLBACK_SUGGESTIONS.sort(() => Math.random() - 0.5).slice(0, 3);
    res.json({ suggestions: fallback });
  }
});

// ── POST /api/ai/chat ─────────────────────────────────────────────────────────
router.post("/chat", auth, async (req, res) => {
  try {
    const { messages } = req.body; // Array of {role, content}

    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "your_openai_api_key_here") {
      const { OpenAI } = require("openai");
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "You are FocusBuddy AI, an expert productivity coach and habit-building specialist. Help users with tasks, habits, focus, time management, and motivation. Be concise, warm, and actionable. Use emojis sparingly for friendliness.",
          },
          ...messages,
        ],
        max_tokens: 500,
      });

      res.json({ reply: completion.choices[0].message.content });
    } else {
      // Fallback chatbot responses
      const userMessage = messages[messages.length - 1]?.content?.toLowerCase() || "";
      let reply = "I'm here to help you stay productive! ";

      if (userMessage.includes("task") || userMessage.includes("todo")) {
        reply += "For tasks, try the Eisenhower Matrix: categorize by urgency and importance. Focus on 'Important + Urgent' first, then 'Important + Not Urgent'.";
      } else if (userMessage.includes("habit")) {
        reply += "Habits are built through consistency. Start tiny — a habit so small it seems ridiculous. Then stack it onto an existing routine.";
      } else if (userMessage.includes("focus") || userMessage.includes("pomodoro")) {
        reply += "The Pomodoro Technique works best when you commit fully. Disable all notifications, close unnecessary tabs, and tell others you're in focus mode.";
      } else if (userMessage.includes("motivation") || userMessage.includes("tired")) {
        reply += "Motivation follows action, not the other way around. Start with just 2 minutes on any task. Once you begin, momentum builds naturally.";
      } else if (userMessage.includes("streak")) {
        reply += "Streaks are powerful! Missing once is human, missing twice is starting a new (bad) habit. If you break a streak, restart immediately — don't let one miss become two.";
      } else {
        reply += "Set clear priorities each morning, protect your peak focus hours, and celebrate every win — no matter how small. You've got this! 💪";
      }

      res.json({ reply });
    }
  } catch (err) {
    console.error("AI chat error:", err);
    res.status(500).json({ error: "AI assistant temporarily unavailable" });
  }
});

// ── POST /api/ai/task-breakdown ───────────────────────────────────────────────
router.post("/task-breakdown", auth, async (req, res) => {
  try {
    const { taskTitle } = req.body;

    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "your_openai_api_key_here") {
      const { OpenAI } = require("openai");
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: `Break down this task into 3-5 specific subtasks for a Pomodoro session (25 min each). Task: "${taskTitle}". Return as JSON array of strings.`,
          },
        ],
        max_tokens: 200,
      });

      const text = completion.choices[0].message.content;
      try {
        const subtasks = JSON.parse(text);
        return res.json({ subtasks });
      } catch {
        return res.json({ subtasks: [text] });
      }
    }

    // Fallback
    res.json({
      subtasks: [
        `Research and gather resources for: ${taskTitle}`,
        `Create an outline or plan for: ${taskTitle}`,
        `Execute the main work on: ${taskTitle}`,
        `Review and refine: ${taskTitle}`,
      ],
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to breakdown task" });
  }
});

module.exports = router;
