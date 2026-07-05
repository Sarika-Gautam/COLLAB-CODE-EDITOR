import { nanoid } from "nanoid";
import pool from "../config/db.js";

// ==========================
// Create Room
// ==========================
export const createRoom = async (req, res) => {
  try {
    const { language } = req.body;

    const roomId = nanoid(8);

    const result = await pool.query(
      `INSERT INTO rooms (room_id, language, code, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        roomId,
        language || "javascript",
        "",
        req.user.id,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Room Created Successfully",
      room: result.rows[0],
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// ==========================
// Join Room
// ==========================
export const joinRoom = async (req, res) => {
  try {
    const { roomId } = req.body;

    console.log("Room ID received:", roomId);

    // Validation
    if (!roomId) {
      return res.status(400).json({
        success: false,
        message: "Room ID is required",
      });
    }

    const result = await pool.query(
      "SELECT * FROM rooms WHERE room_id = $1",
      [roomId]
    );

    console.log("Database Result:", result.rows);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Room Joined Successfully",
      room: result.rows[0],
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ==========================
// Get Room
// ==========================
export const getRoom = async (req, res) => {

  try {

    const { roomId } = req.params;

    const result = await pool.query(
      "SELECT * FROM rooms WHERE room_id = $1",
      [roomId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    res.status(200).json({
      success: true,
      room: result.rows[0],
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};