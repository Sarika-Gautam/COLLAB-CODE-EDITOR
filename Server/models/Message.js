import pool from "../config/db.js";

// ===============================
// SAVE MESSAGE
// ===============================

export const saveMessage = async (roomDbId, userId, username, message) => {

  const result = await pool.query(
    `INSERT INTO messages (room_id, user_id, username, message)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [roomDbId, userId, username, message]
  );

  return result.rows[0];

};

// ===============================
// GET MESSAGES FOR A ROOM
// ===============================

export const getMessagesByRoom = async (roomDbId) => {

  const result = await pool.query(
    `SELECT * FROM messages
     WHERE room_id = $1
     ORDER BY created_at ASC`,
    [roomDbId]
  );

  return result.rows;

};
