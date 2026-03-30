// App.jsx — Root router with auth-guarded routes

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useApp } from "./context/AppContext";
import Sidebar from "./component/layout/Sidebar";
import MobileNav from "./component/layout/MobileNav";
import AuthPage from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import FocusMode from "./pages/FocusMode";
import AIChat from "./pages/AIChat";
import Gamification from "./pages/Gamification";

// Protected route wrapper
function ProtectedRoute({ children }) {
  const { token } = useApp();
  if (!token) return <Navigate to="/auth" replace />;
  return children;
}

// App shell (sidebar + content)
function AppShell({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
      <MobileNav />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell>
                <Dashboard />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/focus"
          element={
            <ProtectedRoute>
              <AppShell>
                <FocusMode />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai"
          element={
            <ProtectedRoute>
              <AppShell>
                <AIChat />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/rewards"
          element={
            <ProtectedRoute>
              <AppShell>
                <Gamification />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
