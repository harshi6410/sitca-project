// backend/src/index.js

const express = require("express");
const cors = require("cors");
const path = require("path");
const helmet = require("helmet");
require("dotenv").config();

// Import routes
const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const playerRoutes = require("./routes/player.routes");

const app = express();

/* ======================================================
   TRUST PROXY (IMPORTANT FOR RAILWAY / CLOUD)
====================================================== */
app.set("trust proxy", 1);

/* ======================================================
   SECURITY HEADERS
====================================================== */
app.use(helmet());

/* ======================================================
   CORS CONFIGURATION (FIXED & SAFE)
====================================================== */
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow Postman, server-to-server, Railway health checks
      if (!origin) return callback(null, true);

      // Allow local frontend
      if (origin === "http://localhost:5173") {
        return callback(null, true);
      }

      // Allow ALL Vercel deployments (prod + preview)
      if (origin.endsWith(".vercel.app")) {
        return callback(null, true);
      }

      // Block everything else silently
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// IMPORTANT: Explicitly allow preflight requests
app.options("*", cors());

/* ======================================================
   BODY PARSERS
====================================================== */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

/* ======================================================
   STATIC FILES (UPLOADS)
====================================================== */
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ======================================================
   ROUTES
====================================================== */
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/player", playerRoutes);

/* ======================================================
   HEALTH CHECK
====================================================== */
app.get("/api/health", (req, res) => {
  res.status(200).json({
    message: "Backend is running!",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

/* ======================================================
   ROOT ENDPOINT
====================================================== */
app.get("/", (req, res) => {
  res.json({
    message: "SITCA 2025 Backend API",
    status: "online",
    timestamp: new Date().toISOString(),
  });
});

/* ======================================================
   404 HANDLER
====================================================== */
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

/* ======================================================
   GLOBAL ERROR HANDLER
====================================================== */
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err);
  res.status(500).json({ error: "Internal server error" });
});

/* ======================================================
   START SERVER
====================================================== */
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});

/* ======================================================
   GRACEFUL SHUTDOWN (RAILWAY SAFE)
====================================================== */
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down...");
  server.close(() => {
    console.log("Server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received. Shutting down...");
  server.close(() => process.exit(0));
});
