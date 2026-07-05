import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createRoom,
  joinRoom,
  getRoom,
} from "../controllers/roomController.js";

const router = express.Router();

// Create Room
router.post("/create", protect, createRoom);

// Join Room
router.post("/join", protect, joinRoom);

// Get Room Details
router.get("/:roomId", protect, getRoom);

export default router;