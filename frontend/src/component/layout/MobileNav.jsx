// components/layout/MobileNav.jsx — Bottom nav for mobile

import React from "react";
import { NavLink } from "react-router-dom";

const NAV = [
  { path: "/", icon: "⬡", label: "Home" },
  { path: "/focus", icon: "◎", label: "Focus" },
  { path: "/ai", icon: "✦", label: "AI" },
  { path: "/rewards", icon: "◈", label: "Rewards" },
];

export default function MobileNav() {
  return (
    <nav style={{
      display: "none",
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      background: "var(--bg-1)",
      borderTop: "1px solid var(--border)",
      zIndex: 100,
      padding: "8px 0 env(safe-area-inset-bottom, 8px)",
    }}
    className="mobile-nav"
    >
      <style>{`
        @media (max-width: 768px) { .mobile-nav { display: flex !important; } }
      `}</style>
      {NAV.map(({ path, icon, label }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          style={({ isActive }) => ({
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "3px",
            padding: "6px",
            textDecoration: "none",
            color: isActive ? "var(--cyan)" : "var(--text-secondary)",
            transition: "color 0.15s",
          })}
        >
          <span style={{ fontSize: "18px", lineHeight: 1 }}>{icon}</span>
          <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "0.03em" }}>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
