// context/AppContext.jsx — Global app state, auth, socket, real-time updates

import React, { createContext, useContext, useEffect, useReducer, useRef } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import api from "../utils/api";

const AppContext = createContext(null);

// ── Initial State ─────────────────────────────────────────────────────────────
const initialState = {
  user: JSON.parse(localStorage.getItem("fb_user")) || null,
  token: localStorage.getItem("fb_token") || null,
  tasks: [],
  habits: [],
  notifications: [],
  unreadCount: 0,
  analytics: null,
  loading: false,
  socketConnected: false,
};

// ── Reducer ───────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case "SET_AUTH":
      return { ...state, user: action.user, token: action.token };
    case "LOGOUT":
      return { ...initialState, user: null, token: null };
    case "SET_TASKS":
      return { ...state, tasks: action.tasks };
    case "ADD_TASK":
      return { ...state, tasks: [action.task, ...state.tasks] };
    case "UPDATE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((t) => (t._id === action.task._id ? action.task : t)),
      };
    case "DELETE_TASK":
      return { ...state, tasks: state.tasks.filter((t) => t._id !== action.id) };
    case "SET_HABITS":
      return { ...state, habits: action.habits };
    case "ADD_HABIT":
      return { ...state, habits: [action.habit, ...state.habits] };
    case "UPDATE_HABIT":
      return {
        ...state,
        habits: state.habits.map((h) =>
          h._id === action.habitId ? { ...h, ...action.data } : h
        ),
      };
    case "SET_NOTIFICATIONS":
      return { ...state, notifications: action.notifications, unreadCount: action.unreadCount };
    case "SET_ANALYTICS":
      return { ...state, analytics: action.analytics };
    case "UPDATE_USER":
      return { ...state, user: { ...state.user, ...action.data } };
    case "SET_LOADING":
      return { ...state, loading: action.loading };
    case "SET_SOCKET":
      return { ...state, socketConnected: action.connected };
    default:
      return state;
  }
}

// ── Provider ──────────────────────────────────────────────────────────────────
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const socketRef = useRef(null);

  // ── Socket.IO Setup ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!state.token || !state.user) return;

    const socket = io(process.env.REACT_APP_SOCKET_URL || "http://localhost:5000", {
      auth: { token: state.token },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      dispatch({ type: "SET_SOCKET", connected: true });
      socket.emit("join_user_room", state.user.id);
    });

    socket.on("disconnect", () => {
      dispatch({ type: "SET_SOCKET", connected: false });
    });

    // Real-time task events
    socket.on("task_created", (task) => dispatch({ type: "ADD_TASK", task }));
    socket.on("task_updated", (task) => dispatch({ type: "UPDATE_TASK", task }));
    socket.on("task_deleted", ({ id }) => dispatch({ type: "DELETE_TASK", id }));

    // Real-time habit events
    socket.on("habit_updated", (data) => {
      dispatch({ type: "UPDATE_HABIT", habitId: data.habitId, data });
      if (data.completedToday) {
        toast.success(`🔥 Habit streak: ${data.streak} days!`);
      }
    });
    socket.on("habit_created", (habit) => dispatch({ type: "ADD_HABIT", habit }));

    // Gamification updates
    socket.on("points_updated", (data) => {
      dispatch({ type: "UPDATE_USER", data });
      toast.success(`⭐ +${data.pointsEarned || ""} points! Level ${data.level}`);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [state.token, state.user]);

  // ── Auth Actions ────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    dispatch({ type: "SET_LOADING", loading: true });
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("fb_token", data.token);
      localStorage.setItem("fb_user", JSON.stringify(data.user));
      dispatch({ type: "SET_AUTH", user: data.user, token: data.token });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Login failed" };
    } finally {
      dispatch({ type: "SET_LOADING", loading: false });
    }
  };

  const signup = async (name, email, password) => {
    dispatch({ type: "SET_LOADING", loading: true });
    try {
      const { data } = await api.post("/auth/signup", { name, email, password });
      localStorage.setItem("fb_token", data.token);
      localStorage.setItem("fb_user", JSON.stringify(data.user));
      dispatch({ type: "SET_AUTH", user: data.user, token: data.token });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error || "Signup failed" };
    } finally {
      dispatch({ type: "SET_LOADING", loading: false });
    }
  };

  const logout = () => {
    localStorage.removeItem("fb_token");
    localStorage.removeItem("fb_user");
    if (socketRef.current) socketRef.current.disconnect();
    dispatch({ type: "LOGOUT" });
  };

  // ── Data Fetchers ───────────────────────────────────────────────────────────
  const fetchTasks = async () => {
    try {
      const { data } = await api.get("/tasks");
      dispatch({ type: "SET_TASKS", tasks: data.tasks });
    } catch (err) {
      console.error("fetchTasks:", err);
    }
  };

  const fetchHabits = async () => {
    try {
      const { data } = await api.get("/habits");
      dispatch({ type: "SET_HABITS", habits: data.habits });
    } catch (err) {
      console.error("fetchHabits:", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get("/notifications");
      dispatch({
        type: "SET_NOTIFICATIONS",
        notifications: data.notifications,
        unreadCount: data.unreadCount,
      });
    } catch (err) {
      console.error("fetchNotifications:", err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const { data } = await api.get("/analytics/summary");
      dispatch({ type: "SET_ANALYTICS", analytics: data });
    } catch (err) {
      console.error("fetchAnalytics:", err);
    }
  };

  // ── Task Actions ────────────────────────────────────────────────────────────
  const createTask = async (taskData) => {
    try {
      const { data } = await api.post("/tasks", taskData);
      return { success: true, task: data.task };
    } catch (err) {
      return { success: false, error: err.response?.data?.error };
    }
  };

  const updateTask = async (id, updates) => {
    try {
      const { data } = await api.put(`/tasks/${id}`, updates);
      return { success: true, task: data.task };
    } catch (err) {
      return { success: false, error: err.response?.data?.error };
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.error };
    }
  };

  // ── Habit Actions ───────────────────────────────────────────────────────────
  const createHabit = async (habitData) => {
    try {
      const { data } = await api.post("/habits", habitData);
      return { success: true, habit: data.habit };
    } catch (err) {
      return { success: false, error: err.response?.data?.error };
    }
  };

  const completeHabit = async (id) => {
    try {
      const { data } = await api.post(`/habits/${id}/complete`);
      // Update local state immediately (socket will also fire)
      dispatch({
        type: "UPDATE_HABIT",
        habitId: id,
        data: { completedToday: data.completedToday, currentStreak: data.habit.currentStreak },
      });
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.response?.data?.error };
    }
  };

  const deleteHabit = async (id) => {
    try {
      await api.delete(`/habits/${id}`);
      dispatch({ type: "SET_HABITS", habits: state.habits.filter((h) => h._id !== id) });
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  };

  const socket = socketRef.current;

  const value = {
    ...state,
    socket,
    login,
    signup,
    logout,
    fetchTasks,
    fetchHabits,
    fetchNotifications,
    fetchAnalytics,
    createTask,
    updateTask,
    deleteTask,
    createHabit,
    completeHabit,
    deleteHabit,
    dispatch,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
};
