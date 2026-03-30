// components/ui/HabitCard.jsx

import React from "react";
import { useApp } from "../../context/AppContext";
import toast from "react-hot-toast";

export default function HabitCard({ habit, onDelete }) {
  const { completeHabit } = useApp();

  const handleComplete = async () => {
    const result = await completeHabit(habit._id);
    if (result.success) {
      if (result.data.completedToday) {
        toast.success(`${habit.icon} ${habit.name} done! 🔥 ${result.data.habit.currentStreak} day streak`);
      } else {
        toast("Habit unmarked", { icon: "↩" });
      }
    } else {
      toast.error("Failed to update habit");
    }
  };

  const rate = habit.completionRate || 0;

  return (
    <div style={{
      background: "var(--bg-2)",
      border: `1px solid ${habit.completedToday ? "rgba(0,229,255,0.25)" : "var(--border)"}`,
      borderRadius: "var(--radius-md)",
      padding: "16px",
      transition: "all 0.2s",
      animation: "slideIn 0.25s ease",
    }}>
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
        <div style={{
          width: "38px",
          height: "38px",
          borderRadius: "10px",
          background: habit.completedToday ? "var(--cyan-dim)" : "var(--bg-3)",
          border: `1px solid ${habit.completedToday ? "rgba(0,229,255,0.2)" : "var(--border)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "18px",
          flexShrink: 0,
        }}>
          {habit.icon || "⭐"}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: "14px",
            fontWeight: 600,
            color: "var(--text-primary)",
            marginBottom: "2px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}>
            {habit.name}
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <span style={{ fontSize: "11px", color: "var(--text-secondary)" }}>
              🔥 {habit.currentStreak || 0}d streak
            </span>
            <span style={{ fontSize: "11px", color: "var(--text-tertiary)" }}>
              {rate}% this month
            </span>
          </div>
        </div>

        <button
          onClick={handleComplete}
          style={{
            width: "32px",
            height: "32px",
            border: `2px solid ${habit.completedToday ? "var(--cyan)" : "var(--border-bright)"}`,
            borderRadius: "8px",
            background: habit.completedToday ? "var(--cyan)" : "transparent",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: habit.completedToday ? "#050511" : "var(--text-secondary)",
            fontSize: "14px",
            fontWeight: 700,
            transition: "all 0.18s",
            flexShrink: 0,
          }}
          title={habit.completedToday ? "Mark incomplete" : "Mark complete"}
        >
          {habit.completedToday ? "✓" : "○"}
        </button>
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: "8px" }}>
        <div style={{
          height: "3px",
          background: "var(--bg-3)",
          borderRadius: "2px",
          overflow: "hidden",
        }}>
          <div style={{
            height: "100%",
            width: `${rate}%`,
            background: habit.completedToday ? "var(--cyan)" : "rgba(0,229,255,0.4)",
            borderRadius: "2px",
            transition: "width 0.5s ease",
          }} />
        </div>
      </div>

      {/* Footer row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{
          fontSize: "10px",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "var(--text-tertiary)",
          background: "var(--bg-3)",
          padding: "2px 7px",
          borderRadius: "100px",
        }}>
          {habit.category}
        </span>

        <div style={{ display: "flex", gap: "4px" }}>
          <span style={{ fontSize: "11px", color: "var(--text-tertiary)" }}>
            Best: {habit.longestStreak || 0}d
          </span>
          {onDelete && (
            <button
              onClick={() => onDelete(habit._id)}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "var(--text-tertiary)",
                fontSize: "13px",
                padding: "0 4px",
                marginLeft: "4px",
                transition: "color 0.15s",
              }}
              onMouseEnter={(e) => e.target.style.color = "var(--rose)"}
              onMouseLeave={(e) => e.target.style.color = "var(--text-tertiary)"}
              title="Delete habit"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
