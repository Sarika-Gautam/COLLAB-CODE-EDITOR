import pool from "../config/db.js";

// ===============================
// SAVE A CODE SNAPSHOT (manual save, not every keystroke)
// ===============================

export const saveCodeSnapshot = async (roomDbId, codeSnapshot, userId, username) => {

  const result = await pool.query(
    `INSERT INTO code_history (room_id, code_snapshot, saved_by, saved_by_username)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [roomDbId, codeSnapshot, userId, username]
  );

  return result.rows[0];

};

// ===============================
// GET HISTORY FOR A ROOM (most recent first)
// ===============================

export const getCodeHistory = async (roomDbId, limit = 20) => {

  const result = await pool.query(
    `SELECT id, code_snapshot, saved_by_username, created_at
     FROM code_history
     WHERE room_id = $1
     ORDER BY created_at DESC
     LIMIT $2`,
    [roomDbId, limit]
  );

  return result.rows;

};

// ===============================
// GET A SPECIFIC SNAPSHOT BY ID (for restore)
// ===============================

export const getCodeSnapshotById = async (snapshotId) => {

  const result = await pool.query(
    `SELECT * FROM code_history WHERE id = $1`,
    [snapshotId]
  );

  return result.rows[0];

};
