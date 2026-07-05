import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";

import { createServer } from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/authRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";

import socketHandler from "./sockets/socket.js";

import pool from "./config/db.js";

dotenv.config();

const app = express();

// =======================
// Middleware
// =======================
app.use(cors());

app.use(express.json());

app.use(morgan("dev"));

// =======================
// Database Connection
// =======================
(async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("✅ Connected to PostgreSQL");
  } catch (err) {
    console.error("❌ PostgreSQL Connection Error:", err.message);
  }
})();

// =======================
// Routes
// =======================
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);

// =======================
// Test Route
// =======================
app.get("/", (req, res) => {
  res.send("🚀 Collab Code Editor API Running...");
});

// =======================
// Create HTTP Server
// =======================
const server = createServer(app);

// =======================
// Socket.IO
// =======================
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

socketHandler(io);

// =======================
// Start Server
// =======================
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});