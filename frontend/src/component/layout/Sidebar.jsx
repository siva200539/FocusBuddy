// components/layout/Sidebar.jsx

import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";

const NAV = [
  { path: "/", icon: "⬡", label: "Dashboard" },
  { path: "/focus", icon: "◎", label: "Focus Mode" },
  { path: "/ai", icon: "✦", label: "AI Assistant" },
  { path: "/rewards", icon: "◈", label: "Rewards" },
];

const styles = {
  sidebar: {
    position: "fixed",
    left: 0,
    top: 0,
    bottom: 0,
    width: "var(--sidebar-w)",
    background: "var(--bg-1)",
    borderRight: "1px solid var(--border)",
    display: "flex",
    flexDirection: "column",
    zIndex: 100,
    padding: "24px 0",
  },
  logo: {
    padding: "0 20px 24px",
    borderBottom: "1px solid var(--border)",
    marginBottom: "16px",
  },
  logoText: {
    fontFamily: "var(--font-display)",
    fontSize: "20px",
    fontWeight: 800,
    color: "var(--cyan)",
    letterSpacing: "-0.02em",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  logoDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "var(--cyan)",
    boxShadow: "0 0 8px var(--cyan)",
  },
  nav: { flex: 1, padding: "0 12px", display: "flex", flexDirection: "column", gap: "4px" },
  footer: {
    padding: "16px 12px 0",
    borderTop: "1px solid var(--border)",
    marginTop: "auto",
  },
  userBlock: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px",
    borderRadius: "var(--radius-sm)",
    marginBottom: "8px",
  },
  avatar: {
    width: "34px",
    height: "34px",
    borderRadius: "10px",
    background: "var(--cyan-dim)",
    border: "1px solid rgba(0,229,255,0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    color: "var(--cyan)",
    flexShrink: 0,
  },
  userName: { fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.2 },
  userLevel: { fontSize: "11px", color: "var(--text-secondary)" },
};

export default function Sidebar() {
  const { user, logout, unreadCount } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <div style={styles.logoText}>
          <div style={styles.logoDot} />
          FocusBuddy
        </div>
      </div>

      <nav style={styles.nav}>
        {NAV.map(({ path, icon, label }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 12px",
              borderRadius: "var(--radius-sm)",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: 500,
              transition: "all 0.15s",
              position: "relative",
              background: isActive ? "var(--cyan-dim)" : "transparent",
              color: isActive ? "var(--cyan)" : "var(--text-secondary)",
              border: isActive ? "1px solid rgba(0,229,255,0.2)" : "1px solid transparent",
            })}
          >
            <span style={{ fontSize: "16px", lineHeight: 1 }}>{icon}</span>
            <span>{label}</span>
            {label === "AI Assistant" && unreadCount > 0 && (
              <span style={{
                marginLeft: "auto",
                background: "var(--cyan)",
                color: "#050511",
                borderRadius: "100px",
                padding: "1px 7px",
                fontSize: "11px",
                fontWeight: 700,
              }}>
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div style={styles.footer}>
        {user && (
          <div style={styles.userBlock}>
            <div style={styles.avatar}>
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={styles.userName} className="truncate">{user.name}</div>
              <div style={styles.userLevel}>Lv.{user.level} · {user.points} pts</div>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            background: "transparent",
            border: "1px solid var(--border)",
            color: "var(--text-secondary)",
            padding: "8px",
            borderRadius: "var(--radius-sm)",
            cursor: "pointer",
            fontSize: "13px",
            fontFamily: "var(--font-body)",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.target.style.color = "var(--rose)";
            e.target.style.borderColor = "rgba(244,63,94,0.3)";
          }}
          onMouseLeave={(e) => {
            e.target.style.color = "var(--text-secondary)";
            e.target.style.borderColor = "var(--border)";
          }}
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}
