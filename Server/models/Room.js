import pool from "../config/db.js";

// ===============================
// CREATE ROOM
// ===============================

export const createRoom = async (roomId, roomName, createdBy) => {

  const result = await pool.query(
    `INSERT INTO rooms (room_id, room_name, created_by)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [roomId, roomName, createdBy]
  );

  return result.rows[0];

};

// ===============================
// FIND ROOM BY room_id (public code)
// ===============================

export const findRoomByRoomId = async (roomId) => {

  const result = await pool.query(
    `SELECT * FROM rooms WHERE room_id = $1`,
    [roomId]
  );

  return result.rows[0];

};

// ===============================
// UPDATE ROOM CODE CONTENT (snapshot save)
// ===============================

export const updateRoomCode = async (roomId, codeContent) => {

  const result = await pool.query(
    `UPDATE rooms
     SET code_content = $1, updated_at = NOW()
     WHERE room_id = $2
     RETURNING *`,
    [codeContent, roomId]
  );

  return result.rows[0];

};

// ===============================
// UPDATE ROOM LANGUAGE
// ===============================

export const updateRoomLanguage = async (roomId, language) => {

  const result = await pool.query(
    `UPDATE rooms
     SET language = $1, updated_at = NOW()
     WHERE room_id = $2
     RETURNING *`,
    [language, roomId]
  );

  return result.rows[0];

};

// ===============================
// ADD MEMBER TO ROOM (idempotent)
// ===============================

export const addRoomMember = async (roomDbId, userId) => {

  await pool.query(
    `INSERT INTO room_members (room_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT (room_id, user_id) DO NOTHING`,
    [roomDbId, userId]
  );

};

// ===============================
// GET ROOMS FOR A USER (recent rooms)
// ===============================

export const getRoomsForUser = async (userId) => {

  const result = await pool.query(
    `SELECT r.* FROM rooms r
     JOIN room_members rm ON rm.room_id = r.id
     WHERE rm.user_id = $1
     ORDER BY r.updated_at DESC`,
    [userId]
  );

  return result.rows;

};
