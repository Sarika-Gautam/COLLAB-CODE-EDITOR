import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import executeRoutes from "./routes/executeRoutes.js";
import pool from "./config/db.js";

dotenv.config();

const app = express();

// ===============================
// MIDDLEWARE
// ===============================

// ===============================
// CORS — supports multiple origins (local + deployed)
// Set CLIENT_URL in .env as comma-separated if needed:
// CLIENT_URL=http://localhost:5173,https://your-app.vercel.app
// ===============================

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());

app.use(cors({
  origin: (origin, callback) => {

    // allow requests with no origin (e.g. Postman, curl, server-to-server)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));

  },
  credentials: true,
}));

app.use(express.json());

// ===============================
// ROUTES
// ===============================

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "CodeSync API is running" });
});

app.get("/health", async (req, res) => {

  try {

    const result = await pool.query("SELECT NOW()");

    res.json({
      success: true,
      message: "✅ Database connected",
      serverTime: result.rows[0].now,
    });

  } catch (err) {

    console.error("DB health check failed:", err.message);

    res.status(500).json({
      success: false,
      message: "❌ Database connection failed",
      error: err.message,
    });

  }

});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/execute", executeRoutes);
// ===============================
// 404 HANDLER
// ===============================

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

export default app;

