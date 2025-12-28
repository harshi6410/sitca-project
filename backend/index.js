// backend/src/index.js
const express = require("express");
const cors = require("cors");
const path = require("path");
const helmet = require("helmet"); // Added for security headers
require("dotenv").config();

// Import routes
const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const playerRoutes = require("./routes/player.routes");

const app = express();

// ==================== SECURITY & MIDDLEWARE ====================
// Enable trust proxy (important for Railway/Vercel)
app.set("trust proxy", 1);

// Security headers (protect against common attacks)
app.use(helmet());

// CORS - Allow your live Vercel frontend + localhost + any preview URLs
const allowedOrigins = [
  "https://sitca-project.vercel.app",
  "https://sitca-project-ieenqmo0q-harshith-b-rs-projects.vercel.app",
  "http://localhost:5173", // Local dev
  "http://localhost:3000", // If using CRA
];

// For production, allow all if needed (temporary)
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

// Parse JSON with size limit for photo uploads
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Serve uploaded player photos statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ==================== ROUTES ====================
// All API endpoints under /api
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/player", playerRoutes);

// Health check (for monitoring)
app.get("/api/health", (req, res) => {
  res.status(200).json({
    message: "Backend is running!",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// Root endpoint (info)
app.get("/", (req, res) => {
  res.json({
    message: "SITCA 2025 Backend API",
    version: "1.0.0",
    status: "online",
    timestamp: new Date().toISOString(),
  });
});

// ==================== ERROR HANDLING ====================
// Catch 404 (route not found)
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error:", err.stack);
  res.status(500).json({ error: "Something went wrong on the server!" });
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown (important for Railway)
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received. Shutting down...");
  server.close(() => {
    process.exit(0);
  });
});
