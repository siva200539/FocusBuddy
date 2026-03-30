/**
 * FocusBuddy - Main Server
 * Express + Socket.IO + MongoDB
 */

require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mongoose = require("mongoose");

// Route imports
//const authRoutes = require("./routes/auth");
//const taskRoutes = require("./routes/tasks");
//const habitRoutes = require("./routes/habits");
//const analyticsRoutes = require("./routes/analytics");
//const notificationRoutes = require("./routes/notifications");
//const aiRoutes = require("./routes/ai");

const app = express();
const httpServer = http.createServer(app);

// ─── MongoDB URI (HARDCODED AS YOU REQUESTED) ─────────────────────────────────
const MONGO_URI =
  "mongodb+srv://siva2005bharathi_db_user:test1@cluster0.iectls7.mongodb.net/focusbuddy?retryWrites=true&w=majority&appName=Cluster0";

// ─── Socket.IO Setup ──────────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Make io accessible to routes
app.set("io", io);

// ─── Socket.IO Events ─────────────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  socket.on("join_user_room", (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined room`);
  });

  socket.on("timer_update", (data) => {
    socket.to(`user_${data.userId}`).emit("timer_sync", data);
  });

  socket.on("habit_completed", (data) => {
    io.to(`user_${data.userId}`).emit("habit_updated", data);
  });

  socket.on("disconnect", () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Dev logger
if (process.env.NODE_ENV !== "production") {
  app.use((req, _res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// ─── Routes ───────────────────────────────────────────────────────────────────
//app.use("/api/auth", authRoutes);
//app.use("/api/tasks", taskRoutes);
//app.use("/api/habits", habitRoutes);
//app.use("/api/analytics", analyticsRoutes);
//app.use("/api/notifications", notificationRoutes);
//app.use("/api/ai", aiRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "FocusBuddy API is running 🚀" });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("Server error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

// ─── MongoDB Connection & Server Start ────────────────────────────────────────
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected successfully");

    const PORT = process.env.PORT || 5000;

    httpServer.listen(PORT, () => {
      console.log(`🚀 FocusBuddy server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
}

startServer();

// Export (optional)
module.exports = { app, io };