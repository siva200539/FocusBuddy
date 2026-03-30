// pages/Gamification.jsx — Rewards, levels, streaks, badges

import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useApp } from "../context/AppContext";

const LEVELS = [
  { level: 1, title: "Beginner", min: 0, max: 100, color: "var(--text-secondary)" },
  { level: 2, title: "Focused", min: 100, max: 300, color: "var(--emerald)" },
  { level: 3, title: "Consistent", min: 300, max: 600, color: "var(--cyan)" },
  { level: 4, title: "Productive", min: 600, max: 1000, color: "#60a5fa" },
  { level: 5, title: "Flow Master", min: 1000, max: 1500, color: "#a78bfa" },
  { level: 6, title: "Habit Hero", min: 1500, max: 2500, color: "var(--amber)" },
  { level: 7, title: "Focus Legend", min: 2500, max: 5000, color: "var(--rose)" },
  { level: 8, title: "Productivity God", min: 5000, max: Infinity, color: "var(--cyan)" },
];

const BADGES = [
  { id: "first_task", icon: "✅", name: "First Step", desc: "Complete your first task", points: 0 },
  { id: "streak_7", icon: "🔥", name: "Week Warrior", desc: "7-day streak", points: 50 },
  { id: "streak_30", icon: "💎", name: "Iron Will", desc: "30-day streak", points: 200 },
  { id: "focus_10", icon: "🍅", name: "Pomodoro Pro", desc: "Complete 10 focus sessions", points: 80 },
  { id: "habits_5", icon: "🌿", name: "Habit Builder", desc: "Create 5 habits", points: 30 },
  { id: "level_3", icon: "⚡", name: "Rising Star", desc: "Reach Level 3", points: 100 },
  { id: "level_5", icon: "🏆", name: "Elite Achiever", desc: "Reach Level 5", points: 300 },
  { id: "tasks_50", icon: "🎯", name: "Task Machine", desc: "Complete 50 tasks", points: 150 },
];

const ACHIEVEMENTS = [
  { title: "Daily Dedication", desc: "Complete all habits for 3 days in a row", reward: "75 pts", icon: "🌟" },
  { title: "Speed Runner", desc: "Complete 5 tasks in one day", reward: "50 pts", icon: "⚡" },
  { title: "Focus Champion", desc: "Log 4 hours of focus time in a week", reward: "100 pts", icon: "🎯" },
  { title: "Consistent Creator", desc: "Add a new habit every week for a month", reward: "200 pts", icon: "🏗" },
  { title: "Morning Warrior", desc: "Complete your habits before noon for 7 days", reward: "120 pts", icon: "🌅" },
];

function LevelBadge({ level, title, color, isCurrentLevel, pct }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "12px 14px",
      background: isCurrentLevel ? "var(--bg-2)" : "transparent",
      border: `1px solid ${isCurrentLevel ? color : "transparent"}`,
      borderRadius: "var(--radius-md)",
      transition: "all 0.2s",
    }}>
      <div style={{
        width: "36px",
        height: "36px",
        borderRadius: "10px",
        background: isCurrentLevel ? `${color}20` : "var(--bg-2)",
        border: `2px solid ${isCurrentLevel ? color : "var(--border)"}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "var(--font-display)",
        fontSize: "14px",
        fontWeight: 800,
        color: isCurrentLevel ? color : "var(--text-tertiary)",
        flexShrink: 0,
      }}>
        {level}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: "13px",
          fontWeight: 600,
          color: isCurrentLevel ? color : "var(--text-secondary)",
          marginBottom: "4px",
        }}>
          {title}
        </div>
        {isCurrentLevel && (
          <div style={{ height: "3px", background: "var(--bg-3)", borderRadius: "2px" }}>
            <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: "2px", transition: "width 0.8s ease" }} />
          </div>
        )}
      </div>
      {isCurrentLevel && (
        <span style={{
          fontSize: "11px",
          color,
          background: `${color}20`,
          padding: "2px 8px",
          borderRadius: "100px",
          fontWeight: 600,
        }}>
          Current
        </span>
      )}
    </div>
  );
}

function BadgeItem({ badge, earned }) {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "8px",
      padding: "16px 12px",
      background: earned ? "var(--bg-2)" : "var(--bg-1)",
      border: `1px solid ${earned ? "var(--border-bright)" : "var(--border)"}`,
      borderRadius: "var(--radius-md)",
      opacity: earned ? 1 : 0.45,
      filter: earned ? "none" : "grayscale(1)",
      transition: "all 0.2s",
      textAlign: "center",
    }}>
      <div style={{ fontSize: "30px", lineHeight: 1 }}>{badge.icon}</div>
      <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-primary)" }}>{badge.name}</div>
      <div style={{ fontSize: "11px", color: "var(--text-secondary)", lineHeight: 1.3 }}>{badge.desc}</div>
      {!earned && (
        <div style={{ fontSize: "10px", color: "var(--text-tertiary)", background: "var(--bg-3)", padding: "2px 8px", borderRadius: "100px" }}>
          Locked
        </div>
      )}
    </div>
  );
}

export default function Gamification() {
  const { user, analytics, fetchAnalytics } = useApp();
  const [weeklyData, setWeeklyData] = useState([]);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  useEffect(() => {
    if (analytics?.weeklyData) {
      setWeeklyData(analytics.weeklyData.map((d) => ({
        day: new Date(d.date).toLocaleDateString("en-US", { weekday: "short" }),
        Points: d.pointsEarned || 0,
        Tasks: d.tasksCompleted || 0,
      })));
    }
  }, [analytics]);

  const points = user?.points || 0;
  const level = user?.level || 1;
  const streak = user?.streak || 0;
  const longestStreak = user?.longestStreak || 0;
  const earnedBadges = user?.badges?.map((b) => b.name) || [];

  // Find current level info
  const levelInfo = LEVELS.find((l) => l.level === level) || LEVELS[0];
  const nextLevel = LEVELS.find((l) => l.level === level + 1);
  const levelPct = nextLevel
    ? Math.round(((points - levelInfo.min) / (nextLevel.min - levelInfo.min)) * 100)
    : 100;
  const ptsToNext = nextLevel ? Math.max(0, nextLevel.min - points) : 0;

  // Radial data
  const radialData = [{ name: "Progress", value: Math.max(5, levelPct), fill: levelInfo.color }];

  return (
    <>
      <Helmet>
        <title>Rewards & Progress — FocusBuddy</title>
        <meta name="description" content="Your gamification dashboard — track XP, levels, streaks, and badges." />
      </Helmet>

      <div className="page-header">
        <h1 className="page-title">◈ Rewards & Progress</h1>
        <p className="page-subtitle">Every task completed, every habit built — it all counts.</p>
      </div>

      {/* Hero stats */}
      <div className="stats-grid" style={{ marginBottom: "28px" }}>
        <div className="stat-card" style={{ borderColor: "rgba(0,229,255,0.2)" }}>
          <div className="stat-icon" style={{ background: "var(--cyan-dim)" }}>⭐</div>
          <div className="stat-value" style={{ color: "var(--cyan)" }}>{points.toLocaleString()}</div>
          <div className="stat-label">Total Points</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: `${levelInfo.color}20` }}>🏅</div>
          <div className="stat-value" style={{ color: levelInfo.color }}>{level}</div>
          <div className="stat-label">{levelInfo.title}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "var(--rose-dim)" }}>🔥</div>
          <div className="stat-value" style={{ color: "var(--rose)" }}>{streak}</div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "var(--amber-dim)" }}>🏆</div>
          <div className="stat-value" style={{ color: "var(--amber)" }}>{longestStreak}</div>
          <div className="stat-label">Best Streak</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: "24px" }}>
        {/* Level progress */}
        <div className="card">
          <h2 className="section-title" style={{ marginBottom: "20px" }}>Level Progress</h2>

          <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "20px" }}>
            {/* Radial chart */}
            <div style={{ width: "110px", height: "110px", flexShrink: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={radialData} startAngle={90} endAngle={-270}>
                  <RadialBar dataKey="value" cornerRadius={8} fill={levelInfo.color} background={{ fill: "var(--bg-3)" }} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "26px", fontWeight: 800, color: levelInfo.color, lineHeight: 1 }}>
                Lv. {level}
              </div>
              <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "4px", marginTop: "4px" }}>
                {levelInfo.title}
              </div>
              <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                {levelPct}% to Level {level + 1}
              </div>
              {ptsToNext > 0 && (
                <div style={{ fontSize: "11px", color: "var(--text-tertiary)", marginTop: "4px" }}>
                  {ptsToNext} pts needed
                </div>
              )}
            </div>
          </div>

          {/* Level ladder */}
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {LEVELS.slice(0, 6).map((l) => (
              <LevelBadge
                key={l.level}
                {...l}
                isCurrentLevel={l.level === level}
                pct={l.level === level ? levelPct : l.level < level ? 100 : 0}
              />
            ))}
          </div>
        </div>

        {/* Streak calendar + points chart */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Streak info */}
          <div className="card" style={{ border: streak > 0 ? "1px solid rgba(244,63,94,0.2)" : undefined }}>
            <h2 className="section-title" style={{ marginBottom: "16px" }}>🔥 Streak Tracker</h2>
            <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
              <div style={{ flex: 1, textAlign: "center", padding: "16px", background: "var(--rose-dim)", borderRadius: "var(--radius-md)", border: "1px solid rgba(244,63,94,0.15)" }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "36px", fontWeight: 800, color: "var(--rose)", lineHeight: 1 }}>{streak}</div>
                <div style={{ fontSize: "11px", color: "var(--rose)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "4px" }}>Current</div>
              </div>
              <div style={{ flex: 1, textAlign: "center", padding: "16px", background: "var(--amber-dim)", borderRadius: "var(--radius-md)", border: "1px solid rgba(245,158,11,0.15)" }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "36px", fontWeight: 800, color: "var(--amber)", lineHeight: 1 }}>{longestStreak}</div>
                <div style={{ fontSize: "11px", color: "var(--amber)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "4px" }}>Best</div>
              </div>
            </div>
            <div style={{ padding: "10px 14px", background: "var(--bg-2)", borderRadius: "var(--radius-sm)", fontSize: "12px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
              {streak === 0
                ? "🌱 Start your streak today! Log in and complete a habit."
                : streak < 7
                ? `🔥 Great start! ${7 - streak} more days to earn the Week Warrior badge.`
                : streak < 30
                ? `💪 On fire! ${30 - streak} days to reach the Iron Will badge.`
                : `🏆 Legendary! ${streak}-day streak. You're unstoppable!`}
            </div>
          </div>

          {/* Points chart */}
          {weeklyData.length > 0 && (
            <div className="card">
              <h2 className="section-title" style={{ marginBottom: "16px" }}>Points This Week</h2>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="day" tick={{ fill: "var(--text-tertiary)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "var(--text-tertiary)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "var(--bg-2)", border: "1px solid var(--border-bright)", borderRadius: "8px", fontSize: "12px" }} />
                  <Bar dataKey="Points" fill="var(--cyan)" radius={[4, 4, 0, 0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="card" style={{ marginBottom: "24px" }}>
        <h2 className="section-title" style={{ marginBottom: "20px" }}>
          Badges
          <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: 400, marginLeft: "8px" }}>
            {earnedBadges.length}/{BADGES.length} earned
          </span>
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "12px" }}>
          {BADGES.map((b) => (
            <BadgeItem key={b.id} badge={b} earned={earnedBadges.includes(b.name)} />
          ))}
        </div>
      </div>

      {/* Upcoming achievements */}
      <div className="card">
        <h2 className="section-title" style={{ marginBottom: "20px" }}>🎯 Upcoming Challenges</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {ACHIEVEMENTS.map((a) => (
            <div key={a.title} style={{
              display: "flex",
              gap: "14px",
              alignItems: "center",
              padding: "14px 16px",
              background: "var(--bg-2)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border)",
              transition: "border-color 0.2s",
            }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "var(--border-bright)"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "var(--border)"}
            >
              <div style={{ fontSize: "24px", lineHeight: 1, flexShrink: 0 }}>{a.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "2px" }}>{a.title}</div>
                <div style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{a.desc}</div>
              </div>
              <div style={{
                fontSize: "12px",
                fontWeight: 700,
                color: "var(--amber)",
                background: "var(--amber-dim)",
                padding: "4px 10px",
                borderRadius: "100px",
                flexShrink: 0,
              }}>
                {a.reward}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
