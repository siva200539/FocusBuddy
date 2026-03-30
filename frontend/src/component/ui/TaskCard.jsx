// components/ui/TaskCard.jsx

import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import toast from "react-hot-toast";

const PRIORITY_COLORS = {
  low: "var(--emerald)",
  medium: "var(--cyan)",
  high: "var(--amber)",
  urgent: "var(--rose)",
};

const PRIORITY_BG = {
  low: "var(--emerald-dim)",
  medium: "var(--cyan-dim)",
  high: "var(--amber-dim)",
  urgent: "var(--rose-dim)",
};

export default function TaskCard({ task, onEdit }) {
  const { updateTask, deleteTask } = useApp();
  const [deleting, setDeleting] = useState(false);

  const isCompleted = task.status === "completed";

  const handleToggle = async () => {
    const newStatus = isCompleted ? "todo" : "completed";
    const result = await updateTask(task._id, { status: newStatus });
    if (result.success && !isCompleted) {
      toast.success(`✅ Task done! +${task.points} pts`);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    const result = await deleteTask(task._id);
    if (!result.success) {
      toast.error("Failed to delete task");
      setDeleting(false);
    }
  };

  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date() && !isCompleted;

  return (
    <div style={{
      background: "var(--bg-2)",
      border: `1px solid ${isCompleted ? "var(--border)" : "var(--border-bright)"}`,
      borderRadius: "var(--radius-md)",
      padding: "14px 16px",
      display: "flex",
      gap: "12px",
      alignItems: "flex-start",
      opacity: deleting ? 0.4 : 1,
      transition: "all 0.2s",
      animation: "slideIn 0.25s ease",
    }}>
      {/* Checkbox */}
      <button
        onClick={handleToggle}
        style={{
          width: "20px",
          height: "20px",
          border: `2px solid ${isCompleted ? "var(--cyan)" : "var(--border-bright)"}`,
          borderRadius: "6px",
          background: isCompleted ? "var(--cyan)" : "transparent",
          cursor: "pointer",
          flexShrink: 0,
          marginTop: "2px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#050511",
          fontSize: "12px",
          fontWeight: 700,
          transition: "all 0.15s",
        }}
      >
        {isCompleted && "✓"}
      </button>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: "14px",
          fontWeight: 500,
          color: isCompleted ? "var(--text-tertiary)" : "var(--text-primary)",
          textDecoration: isCompleted ? "line-through" : "none",
          marginBottom: "6px",
          wordBreak: "break-word",
        }}>
          {task.title}
        </div>

        {task.description && (
          <div style={{
            fontSize: "12px",
            color: "var(--text-secondary)",
            marginBottom: "8px",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}>
            {task.description}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {/* Priority */}
          <span style={{
            padding: "2px 8px",
            borderRadius: "100px",
            fontSize: "11px",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            background: PRIORITY_BG[task.priority],
            color: PRIORITY_COLORS[task.priority],
          }}>
            {task.priority}
          </span>

          {/* Category */}
          {task.category && task.category !== "General" && (
            <span style={{ fontSize: "12px", color: "var(--text-tertiary)" }}>
              {task.category}
            </span>
          )}

          {/* Due date */}
          {dueDate && (
            <span style={{
              fontSize: "11px",
              color: isOverdue ? "var(--rose)" : "var(--text-tertiary)",
              fontWeight: isOverdue ? 600 : 400,
            }}>
              {isOverdue ? "⚠ " : ""}
              {dueDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          )}

          {/* Pomodoros */}
          {task.estimatedPomodoros > 0 && (
            <span style={{ fontSize: "11px", color: "var(--text-tertiary)" }}>
              🍅 {task.completedPomodoros}/{task.estimatedPomodoros}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
        {onEdit && (
          <button
            onClick={() => onEdit(task)}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "var(--text-tertiary)",
              fontSize: "14px",
              padding: "4px 6px",
              borderRadius: "6px",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => e.target.style.color = "var(--text-primary)"}
            onMouseLeave={(e) => e.target.style.color = "var(--text-tertiary)"}
            title="Edit"
          >
            ✎
          </button>
        )}
        <button
          onClick={handleDelete}
          disabled={deleting}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "var(--text-tertiary)",
            fontSize: "14px",
            padding: "4px 6px",
            borderRadius: "6px",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => e.target.style.color = "var(--rose)"}
          onMouseLeave={(e) => e.target.style.color = "var(--text-tertiary)"}
          title="Delete"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
