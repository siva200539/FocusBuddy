// pages/FocusMode.jsx — Pomodoro timer with task selection and session logging

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import api from "../utils/api";

const MODES = {
  work: { label: "Focus", duration: 25, color: "var(--cyan)" },
  short: { label: "Short Break", duration: 5, color: "var(--emerald)" },
  long: { label: "Long Break", duration: 15, color: "#a78bfa" },
};

function fmt(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// Progress ring
function Ring({ pct, color, size = 260 }) {
  const r = (size - 20) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * (1 - pct);
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-3)" strokeWidth={8} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={8} strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={dash}
        style={{ transition: "stroke-dashoffset 0.5s ease, stroke 0.3s" }}
      />
    </svg>
  );
}

export default function FocusMode() {
  const { tasks, fetchTasks, user } = useApp();
  const [mode, setMode] = useState("work");
  const [secs, setSecs] = useState(MODES.work.duration * 60);
  const [running, setRunning] = useState(false);
  const [sessionsDone, setSessionsDone] = useState(0);
  const [selectedTask, setSelectedTask] = useState("");
  const [customWork, setCustomWork] = useState(user?.settings?.pomodoroWork || 25);
  const [showSettings, setShowSettings] = useState(false);
  const [sessionLog, setSessionLog] = useState([]);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Update document title while running
  useEffect(() => {
    if (running) document.title = `${fmt(secs)} — FocusBuddy`;
    else document.title = "Focus Mode — FocusBuddy";
    return () => { document.title = "FocusBuddy"; };
  }, [secs, running]);

  // Timer tick
  useEffect(() => {
    if (!running) { clearInterval(intervalRef.current); return; }
    intervalRef.current = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          handleTimerEnd();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  const handleTimerEnd = useCallback(async () => {
    setRunning(false);
    const isWork = mode === "work";

    if (isWork) {
      const dur = customWork;
      setSessionsDone((n) => n + 1);

      // Log session to backend
      try {
        if (selectedTask) await api.post(`/tasks/${selectedTask}/pomodoro`, { duration: dur, completed: true });
        await api.post("/analytics/focus-session", { duration: dur, taskId: selectedTask || null });
      } catch (e) {}

      const taskName = tasks.find((t) => t._id === selectedTask)?.title || "";
      setSessionLog((log) => [
        { time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), label: taskName || "Focus session", duration: dur },
        ...log.slice(0, 9),
      ]);

      toast.success("🍅 Pomodoro complete! Great focus!", { duration: 4000 });

      // Auto-suggest break
      const nextMode = (sessionsDone + 1) % 4 === 0 ? "long" : "short";
      setTimeout(() => {
        setMode(nextMode);
        setSecs(MODES[nextMode].duration * 60);
        toast(`☕ Time for a ${MODES[nextMode].label.toLowerCase()}!`, { icon: "⏸" });
      }, 1500);
    } else {
      toast("Break over — ready to focus again?", { icon: "💪" });
      setMode("work");
      setSecs(customWork * 60);
    }
  }, [mode, selectedTask, tasks, sessionsDone, customWork]);

  const switchMode = (m) => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setMode(m);
    setSecs((m === "work" ? customWork : MODES[m].duration) * 60);
  };

  const toggleTimer = () => {
    if (!running) startTimeRef.current = Date.now();
    setRunning((r) => !r);
  };

  const reset = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setSecs((mode === "work" ? customWork : MODES[mode].duration) * 60);
  };

  const totalSecs = (mode === "work" ? customWork : MODES[mode].duration) * 60;
  const pct = 1 - secs / totalSecs;
  const currentColor = MODES[mode].color;
  const activeTasks = tasks.filter((t) => t.status !== "completed");

  return (
    <>
      <Helmet>
        <title>Focus Mode — FocusBuddy</title>
        <meta name="description" content="Pomodoro timer for deep focus sessions. Track your productivity." />
      </Helmet>

      <div className="page-header">
        <h1 className="page-title">◎ Focus Mode</h1>
        <p className="page-subtitle">Deep work, one Pomodoro at a time.</p>
      </div>

      <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
        {/* Timer column */}
        <div style={{ flex: "1", minWidth: "280px" }}>
          {/* Mode tabs */}
          <div style={{
            display: "flex",
            gap: "8px",
            marginBottom: "32px",
            background: "var(--bg-1)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "6px",
          }}>
            {Object.entries(MODES).map(([key, { label }]) => (
              <button key={key} onClick={() => switchMode(key)}
                style={{
                  flex: 1,
                  padding: "8px",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontFamily: "var(--font-body)",
                  fontSize: "13px",
                  fontWeight: 600,
                  transition: "all 0.2s",
                  background: mode === key ? "var(--bg-3)" : "transparent",
                  color: mode === key ? currentColor : "var(--text-tertiary)",
                }}>
                {label}
              </button>
            ))}
          </div>

          {/* Timer ring */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "32px" }}>
            <div style={{ position: "relative", display: "inline-flex" }}>
              <Ring pct={pct} color={currentColor} />
              <div style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                animation: running && secs <= 10 ? "timerPulse 1s infinite" : "none",
              }}>
                <div style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "52px",
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                  color: currentColor,
                  lineHeight: 1,
                }}>
                  {fmt(secs)}
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "6px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  {MODES[mode].label}
                </div>
              </div>
            </div>

            {/* Sessions dots */}
            <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} style={{
                  width: "10px", height: "10px", borderRadius: "50%",
                  background: i < sessionsDone % 4 ? currentColor : "var(--bg-3)",
                  border: `1px solid ${i < sessionsDone % 4 ? currentColor : "var(--border)"}`,
                  boxShadow: i < sessionsDone % 4 ? `0 0 6px ${currentColor}` : "none",
                  transition: "all 0.3s",
                }} />
              ))}
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-tertiary)", marginTop: "8px" }}>
              {sessionsDone} session{sessionsDone !== 1 ? "s" : ""} completed today
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginBottom: "24px" }}>
            <button onClick={reset} className="btn btn-secondary btn-icon" style={{ width: "44px", height: "44px", borderRadius: "50%" }} title="Reset">
              ↺
            </button>
            <button onClick={toggleTimer} style={{
              width: "72px", height: "72px", borderRadius: "50%",
              background: running ? "var(--bg-2)" : currentColor,
              border: `2px solid ${currentColor}`,
              color: running ? currentColor : "#050511",
              fontSize: "22px",
              cursor: "pointer",
              transition: "all 0.2s",
              boxShadow: running ? "none" : `0 0 20px ${currentColor}40`,
              fontFamily: "var(--font-display)",
              fontWeight: 700,
            }}>
              {running ? "⏸" : "▶"}
            </button>
            <button onClick={() => setShowSettings((s) => !s)} className="btn btn-secondary btn-icon" style={{ width: "44px", height: "44px", borderRadius: "50%" }} title="Settings">
              ⚙
            </button>
          </div>

          {/* Custom settings */}
          {showSettings && (
            <div className="card" style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "12px", color: "var(--text-secondary)" }}>Timer Settings</div>
              <div className="form-group">
                <label className="form-label">Focus Duration (minutes)</label>
                <input className="input" type="number" min={5} max={90} value={customWork}
                  onChange={(e) => { setCustomWork(parseInt(e.target.value) || 25); if (!running) setSecs(parseInt(e.target.value) * 60 || 25 * 60); }} />
              </div>
            </div>
          )}

          {/* Task selector */}
          <div className="form-group">
            <label className="form-label">Focus on task (optional)</label>
            <select className="input" value={selectedTask} onChange={(e) => setSelectedTask(e.target.value)}>
              <option value="">— Free focus —</option>
              {activeTasks.map((t) => (
                <option key={t._id} value={t._id}>
                  [{t.priority.toUpperCase()}] {t.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right column — tips + log */}
        <div style={{ width: "280px", flexShrink: 0 }}>
          {/* Technique info */}
          <div className="card" style={{ marginBottom: "16px" }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "14px", fontWeight: 700, marginBottom: "12px" }}>
              🍅 The Pomodoro Method
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)", lineHeight: 1.7 }}>
              <div style={{ display: "flex", gap: "8px", marginBottom: "6px" }}>
                <span style={{ color: "var(--cyan)", fontWeight: 600 }}>1.</span>
                Focus for {customWork} minutes on one task
              </div>
              <div style={{ display: "flex", gap: "8px", marginBottom: "6px" }}>
                <span style={{ color: "var(--cyan)", fontWeight: 600 }}>2.</span>
                Take a 5-minute break
              </div>
              <div style={{ display: "flex", gap: "8px", marginBottom: "6px" }}>
                <span style={{ color: "var(--cyan)", fontWeight: 600 }}>3.</span>
                After 4 sessions, take a longer break
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <span style={{ color: "var(--cyan)", fontWeight: 600 }}>4.</span>
                Repeat for maximum productivity!
              </div>
            </div>
          </div>

          {/* Session log */}
          <div className="card">
            <div style={{ fontFamily: "var(--font-display)", fontSize: "14px", fontWeight: 700, marginBottom: "12px" }}>
              Today's Sessions
            </div>
            {sessionLog.length === 0 ? (
              <div style={{ fontSize: "12px", color: "var(--text-tertiary)", textAlign: "center", padding: "16px 0" }}>
                No sessions yet — start your first Pomodoro!
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {sessionLog.map((s, i) => (
                  <div key={i} style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 10px",
                    background: "var(--bg-2)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}>
                    <div>
                      <div style={{ color: "var(--text-primary)", fontWeight: 500, marginBottom: "2px" }}>
                        {s.label || "Focus session"}
                      </div>
                      <div style={{ color: "var(--text-tertiary)" }}>{s.time}</div>
                    </div>
                    <div style={{ color: "var(--cyan)", fontWeight: 600, background: "var(--cyan-dim)", padding: "2px 8px", borderRadius: "100px" }}>
                      {s.duration}m
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Focus tips */}
          <div style={{ marginTop: "16px", padding: "14px", background: "var(--violet-dim)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "var(--radius-md)" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#a78bfa", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "8px" }}>
              ✦ Focus Tip
            </div>
            <div style={{ fontSize: "12px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
              {TIPS[sessionsDone % TIPS.length]}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const TIPS = [
  "Close all unnecessary browser tabs before starting your session.",
  "Put your phone in another room — physical distance reduces distraction.",
  "Write down the exact task you'll work on before hitting start.",
  "Drink a glass of water before each Pomodoro session.",
  "Noise-cancelling headphones or white noise can dramatically boost focus.",
  "If a thought distracts you, write it down and return to work — don't act on it.",
  "Your brain needs 20 minutes to reach a deep focus state. Don't quit early!",
];
