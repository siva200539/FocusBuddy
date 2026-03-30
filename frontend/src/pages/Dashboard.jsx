// pages/Dashboard.jsx — Main dashboard with tasks, habits, analytics charts

import React, { useEffect, useState, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from "recharts";
import { useApp } from "../context/AppContext";
import TaskCard from "../component/ui/TaskCard"
import HabitCard from "../component/ui/HabitCard";
import api from "../utils/api";

// ── Add Task Modal ─────────────────────────────────────────────────────────────
function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState(
    task || { title: "", description: "", priority: "medium", category: "General", estimatedPomodoros: 1, dueDate: "" }
  );
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required");
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{task ? "Edit Task" : "New Task"}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="input" placeholder="What needs to be done?" value={form.title}
              onChange={(e) => set("title", e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="input" placeholder="Optional details…" value={form.description}
              onChange={(e) => set("description", e.target.value)} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select className="input" value={form.priority} onChange={(e) => set("priority", e.target.value)}>
                {["low", "medium", "high", "urgent"].map((p) => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input className="input" placeholder="e.g. Work, Study" value={form.category}
                onChange={(e) => set("category", e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input className="input" type="date" value={form.dueDate ? form.dueDate.split("T")[0] : ""}
                onChange={(e) => set("dueDate", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Pomodoros</label>
              <input className="input" type="number" min={1} max={20} value={form.estimatedPomodoros}
                onChange={(e) => set("estimatedPomodoros", parseInt(e.target.value) || 1)} />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14 }} /> : task ? "Save Changes" : "Add Task"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Add Habit Modal ────────────────────────────────────────────────────────────
function HabitModal({ onClose, onSave }) {
  const ICONS = ["💪", "📚", "🧘", "🏃", "💧", "🥗", "😴", "✍️", "🎯", "🌿"];
  const [form, setForm] = useState({ name: "", icon: "⭐", category: "other", frequency: "daily" });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Habit name is required");
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">New Habit</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Choose Icon</label>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "4px" }}>
              {ICONS.map((ic) => (
                <button key={ic} type="button" onClick={() => set("icon", ic)}
                  style={{
                    width: "36px", height: "36px", borderRadius: "8px", border: `2px solid ${form.icon === ic ? "var(--cyan)" : "var(--border)"}`,
                    background: form.icon === ic ? "var(--cyan-dim)" : "var(--bg-2)", cursor: "pointer", fontSize: "18px",
                    display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s",
                  }}>
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Habit Name *</label>
            <input className="input" placeholder="e.g. Morning meditation" value={form.name}
              onChange={(e) => set("name", e.target.value)} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="input" value={form.category} onChange={(e) => set("category", e.target.value)}>
                {["health", "learning", "productivity", "mindfulness", "fitness", "other"].map((c) => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Frequency</label>
              <select className="input" value={form.frequency} onChange={(e) => set("frequency", e.target.value)}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
            {saving ? <span className="spinner" style={{ width: 14, height: 14 }} /> : "Add Habit"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Custom chart tooltip ───────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "var(--bg-2)", border: "1px solid var(--border-bright)",
      borderRadius: "8px", padding: "10px 14px", fontSize: "12px",
    }}>
      <div style={{ color: "var(--text-secondary)", marginBottom: "4px" }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color, fontWeight: 600 }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, tasks, habits, analytics, fetchTasks, fetchHabits, fetchAnalytics, createTask, updateTask, createHabit, deleteHabit } = useApp();
  const navigate = useNavigate();
  const [taskModal, setTaskModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [habitModal, setHabitModal] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [filter, setFilter] = useState("all"); // all | todo | in_progress | completed

  const load = useCallback(() => {
    fetchTasks();
    fetchHabits();
    fetchAnalytics();
  }, [fetchTasks, fetchHabits, fetchAnalytics]);

  useEffect(() => { load(); }, [load]);

  // Load AI suggestions
  useEffect(() => {
    api.post("/ai/suggestions").then(({ data }) => setAiSuggestions(data.suggestions || [])).catch(() => {});
  }, []);

  // Handlers
  const handleSaveTask = async (form) => {
    let result;
    if (editTask) {
      result = await updateTask(editTask._id, form);
      if (result.success) toast.success("Task updated");
    } else {
      result = await createTask(form);
      if (result.success) toast.success("Task added!");
    }
    if (result.success) { setTaskModal(false); setEditTask(null); }
    else toast.error(result.error || "Failed to save task");
  };

  const handleSaveHabit = async (form) => {
    const result = await createHabit(form);
    if (result.success) { toast.success("Habit created! 🎯"); setHabitModal(false); }
    else toast.error(result.error || "Failed to create habit");
  };

  // Stats
  const todoCount = tasks.filter((t) => t.status === "todo").length;
  const doneCount = tasks.filter((t) => t.status === "completed").length;
  const habitsDoneToday = habits.filter((h) => h.completedToday).length;
  const progressPct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  // Filtered tasks
  const filteredTasks = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  // Chart data from analytics weeklyData
  const chartData = (analytics?.weeklyData || []).map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-US", { weekday: "short" }),
    Tasks: d.tasksCompleted || 0,
    Habits: d.habitsCompleted || 0,
    Focus: Math.round((d.focusMinutes || 0) / 60 * 10) / 10,
  }));

  return (
    <>
      <Helmet>
        <title>Dashboard — FocusBuddy</title>
        <meta name="description" content="Your productivity dashboard — track tasks, habits, and analytics." />
      </Helmet>

      {/* Page header */}
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="page-title">
            {getGreeting()}, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="page-subtitle">Here's your productivity snapshot for today.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/focus")}>
          ◎ Start Focus
        </button>
      </div>

      {/* Stats row */}
      <div className="stats-grid">
        <StatCard icon="✅" label="Tasks Done" value={doneCount} color="var(--cyan)" bg="var(--cyan-dim)" />
        <StatCard icon="📋" label="Remaining" value={todoCount} color="var(--amber)" bg="var(--amber-dim)" />
        <StatCard icon="🔥" label="Streak" value={`${user?.streak || 0}d`} color="var(--rose)" bg="var(--rose-dim)" />
        <StatCard icon="⭐" label="Points" value={user?.points || 0} color="#a78bfa" bg="var(--violet-dim)" />
        <StatCard icon="🧘" label="Habits Today" value={`${habitsDoneToday}/${habits.length}`} color="var(--emerald)" bg="var(--emerald-dim)" />
        <StatCard icon="🏆" label="Level" value={user?.level || 1} color="var(--amber)" bg="var(--amber-dim)" />
      </div>

      {/* Main grid */}
      <div className="grid-2" style={{ marginBottom: "24px" }}>

        {/* Tasks column */}
        <div>
          <div className="section-header">
            <div>
              <h2 className="section-title">Tasks</h2>
              <div style={{ marginTop: "8px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {["all", "todo", "in_progress", "completed"].map((f) => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-secondary"}`}
                    style={{ padding: "4px 10px", fontSize: "11px", textTransform: "capitalize" }}>
                    {f === "all" ? "All" : f.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => { setEditTask(null); setTaskModal(true); }}>
              + Add
            </button>
          </div>

          {/* Progress bar */}
          {tasks.length > 0 && (
            <div style={{ marginBottom: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--text-secondary)", marginBottom: "6px" }}>
                <span>{doneCount} of {tasks.length} completed</span>
                <span>{progressPct}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "480px", overflowY: "auto" }}>
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <div className="empty-state-title">No tasks here</div>
                <div className="empty-state-text">Add your first task to get started</div>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <TaskCard key={task._id} task={task} onEdit={(t) => { setEditTask(t); setTaskModal(true); }} />
              ))
            )}
          </div>
        </div>

        {/* Habits column */}
        <div>
          <div className="section-header">
            <h2 className="section-title">Today's Habits</h2>
            <button className="btn btn-primary btn-sm" onClick={() => setHabitModal(true)}>
              + Add
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "560px", overflowY: "auto" }}>
            {habits.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🧘</div>
                <div className="empty-state-title">No habits yet</div>
                <div className="empty-state-text">Build a routine — add your first habit</div>
              </div>
            ) : (
              habits.map((h) => (
                <HabitCard key={h._id} habit={h} onDelete={deleteHabit} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Charts row */}
      {chartData.length > 0 && (
        <div className="card" style={{ marginBottom: "24px" }}>
          <div className="section-header">
            <h2 className="section-title">Weekly Progress</h2>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="taskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="habitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: "var(--text-tertiary)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-tertiary)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Tasks" stroke="#00e5ff" strokeWidth={2} fill="url(#taskGrad)" />
              <Area type="monotone" dataKey="Habits" stroke="#10b981" strokeWidth={2} fill="url(#habitGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* AI Suggestions */}
      {aiSuggestions.length > 0 && (
        <div className="card card-glow" style={{ marginBottom: "24px" }}>
          <div className="section-header">
            <h2 className="section-title">✦ AI Suggestions</h2>
            <span style={{ fontSize: "11px", color: "var(--cyan)", background: "var(--cyan-dim)", padding: "2px 8px", borderRadius: "100px" }}>
              Powered by AI
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {aiSuggestions.map((s, i) => (
              <div key={i} style={{
                padding: "12px 14px",
                background: "var(--bg-2)",
                borderRadius: "var(--radius-sm)",
                fontSize: "13px",
                color: "var(--text-secondary)",
                display: "flex",
                gap: "10px",
                alignItems: "flex-start",
                lineHeight: 1.5,
              }}>
                <span style={{ color: "var(--cyan)", flexShrink: 0, marginTop: "2px" }}>✦</span>
                {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {taskModal && (
        <TaskModal task={editTask} onClose={() => { setTaskModal(false); setEditTask(null); }} onSave={handleSaveTask} />
      )}
      {habitModal && (
        <HabitModal onClose={() => setHabitModal(false)} onSave={handleSaveHabit} />
      )}
    </>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color, bg }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg, color }}>{icon}</div>
      <div className="stat-value" style={{ color }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
