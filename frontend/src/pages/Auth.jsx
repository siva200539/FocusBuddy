// pages/Auth.jsx — Login / Signup with animated background

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";

export default function AuthPage() {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const { login, signup, token } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) navigate("/", { replace: true });
  }, [token, navigate]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    let result;
    if (mode === "login") {
      result = await login(form.email, form.password);
    } else {
      if (!form.name.trim()) {
        toast.error("Name is required");
        setSubmitting(false);
        return;
      }
      result = await signup(form.name, form.email, form.password);
    }
    setSubmitting(false);
    if (result.success) {
      toast.success(mode === "login" ? "Welcome back! 👋" : "Account created! 🎉");
      navigate("/");
    } else {
      toast.error(result.error || "Something went wrong");
    }
  };

  return (
    <>
      <Helmet>
        <title>{mode === "login" ? "Sign In" : "Create Account"} — FocusBuddy</title>
      </Helmet>

      <div style={{
        minHeight: "100vh",
        background: "var(--bg-0)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Background decoration */}
        <div style={{
          position: "absolute",
          top: "-20%",
          right: "-10%",
          width: "500px",
          height: "500px",
          background: "radial-gradient(circle, rgba(0,229,255,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute",
          bottom: "-10%",
          left: "-5%",
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div style={{
          width: "100%",
          maxWidth: "420px",
          animation: "slideUp 0.4s ease",
        }}>
          {/* Logo */}
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "8px",
            }}>
              <div style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: "var(--cyan)",
                boxShadow: "0 0 12px var(--cyan)",
              }} />
              <span style={{
                fontFamily: "var(--font-display)",
                fontSize: "26px",
                fontWeight: 800,
                color: "var(--cyan)",
                letterSpacing: "-0.02em",
              }}>
                FocusBuddy
              </span>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              Build habits. Stay focused. Achieve more.
            </p>
          </div>

          {/* Card */}
          <div style={{
            background: "var(--bg-1)",
            border: "1px solid var(--border-bright)",
            borderRadius: "var(--radius-xl)",
            padding: "32px",
            boxShadow: "var(--shadow-card)",
          }}>
            {/* Tab Toggle */}
            <div style={{
              display: "flex",
              background: "var(--bg-2)",
              borderRadius: "var(--radius-sm)",
              padding: "4px",
              marginBottom: "28px",
            }}>
              {["login", "signup"].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    flex: 1,
                    padding: "8px",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontFamily: "var(--font-body)",
                    fontSize: "13px",
                    fontWeight: 600,
                    transition: "all 0.2s",
                    background: mode === m ? "var(--bg-3)" : "transparent",
                    color: mode === m ? "var(--text-primary)" : "var(--text-tertiary)",
                    textTransform: "capitalize",
                  }}
                >
                  {m === "login" ? "Sign In" : "Sign Up"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit}>
              {mode === "signup" && (
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input
                    className="input"
                    name="name"
                    type="text"
                    placeholder="Jane Doe"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="input"
                  name="email"
                  type="email"
                  placeholder="jane@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="input"
                  name="password"
                  type="password"
                  placeholder={mode === "signup" ? "At least 6 characters" : "••••••••"}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary btn-lg"
                style={{ width: "100%", justifyContent: "center", marginTop: "8px" }}
              >
                {submitting ? (
                  <span className="spinner" style={{ width: "16px", height: "16px" }} />
                ) : (
                  mode === "login" ? "Sign In →" : "Create Account →"
                )}
              </button>
            </form>

            {/* Demo hint */}
            <div style={{
              marginTop: "20px",
              padding: "12px",
              background: "var(--cyan-dim)",
              borderRadius: "var(--radius-sm)",
              border: "1px solid rgba(0,229,255,0.15)",
              fontSize: "12px",
              color: "var(--text-secondary)",
              textAlign: "center",
            }}>
              💡 Create an account to start tracking your habits and tasks
            </div>
          </div>

          {/* Features strip */}
          <div style={{
            display: "flex",
            justifyContent: "center",
            gap: "24px",
            marginTop: "28px",
          }}>
            {["🍅 Pomodoro", "📊 Analytics", "🤖 AI Coach", "🎮 Gamified"].map((f) => (
              <span key={f} style={{ fontSize: "12px", color: "var(--text-tertiary)" }}>{f}</span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
