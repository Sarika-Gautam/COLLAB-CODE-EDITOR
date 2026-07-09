import {
  createRoom,
  findRoomByRoomId,
  addRoomMember,
  getRoomsForUser,
  updateRoomCode,
} from "../models/Room.js";

import { getMessagesByRoom } from "../models/Message.js";

import {
  saveCodeSnapshot,
  getCodeHistory,
  getCodeSnapshotById,
} from "../models/CodeHistory.js";

// ===============================
// GENERATE SHORT ROOM CODE
// ===============================

const generateRoomCode = () => {

  return Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase();

};

// ===============================
// CREATE ROOM
// ===============================

export const createRoomHandler = async (req, res) => {

  try {

    const { roomName } = req.body;
    const userId = req.user.id;

    let roomId = generateRoomCode();

    let existing = await findRoomByRoomId(roomId);

    while (existing) {
      roomId = generateRoomCode();
      existing = await findRoomByRoomId(roomId);
    }

    const room = await createRoom(roomId, roomName || "Untitled Room", userId);

    await addRoomMember(room.id, userId);

    res.status(201).json({
      success: true,
      message: "Room created successfully",
      room,
    });

  } catch (err) {

    console.error("Create room error:", err);
    res.status(500).json({ success: false, message: "Server error creating room" });

  }

};

// ===============================
// JOIN ROOM
// ===============================

export const joinRoomHandler = async (req, res) => {

  try {

    const { roomId } = req.params;
    const userId = req.user.id;

    const room = await findRoomByRoomId(roomId);

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    await addRoomMember(room.id, userId);

    const messages = await getMessagesByRoom(room.id);

    res.status(200).json({
      success: true,
      message: "Joined room successfully",
      room,
      messages,
    });

  } catch (err) {

    console.error("Join room error:", err);
    res.status(500).json({ success: false, message: "Server error joining room" });

  }

};

// ===============================
// GET ROOM DETAILS
// ===============================

export const getRoomHandler = async (req, res) => {

  try {

    const { roomId } = req.params;

    const room = await findRoomByRoomId(roomId);

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    const messages = await getMessagesByRoom(room.id);

    res.status(200).json({
      success: true,
      room,
      messages,
    });

  } catch (err) {

    console.error("Get room error:", err);
    res.status(500).json({ success: false, message: "Server error fetching room" });

  }

};

// ===============================
// GET USER'S RECENT ROOMS
// ===============================

export const getMyRoomsHandler = async (req, res) => {

  try {

    const userId = req.user.id;

    const rooms = await getRoomsForUser(userId);

    res.status(200).json({
      success: true,
      rooms,
    });

  } catch (err) {

    console.error("Get my rooms error:", err);
    res.status(500).json({ success: false, message: "Server error fetching rooms" });

  }

};

// ===============================
// SAVE CODE (manual save button -> live snapshot + history entry)
// ===============================

export const saveCodeHandler = async (req, res) => {

  try {

    const { roomId } = req.params;
    const { code } = req.body;
    const userId = req.user.id;
    const username = req.user.username;

    if (code === undefined) {
      return res.status(400).json({ success: false, message: "Code content is required" });
    }

    const room = await findRoomByRoomId(roomId);

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    const updatedRoom = await updateRoomCode(roomId, code);

    const snapshot = await saveCodeSnapshot(room.id, code, userId, username);

    res.status(200).json({
      success: true,
      message: "Code saved successfully",
      room: updatedRoom,
      snapshot,
    });

  } catch (err) {

    console.error("Save code error:", err);
    res.status(500).json({ success: false, message: "Server error saving code" });

  }

};

// ===============================
// LOAD CODE (latest saved snapshot for a room)
// ===============================

export const loadCodeHandler = async (req, res) => {

  try {

    const { roomId } = req.params;

    const room = await findRoomByRoomId(roomId);

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    res.status(200).json({
      success: true,
      code: room.code_content,
      language: room.language,
    });

  } catch (err) {

    console.error("Load code error:", err);
    res.status(500).json({ success: false, message: "Server error loading code" });

  }

};

// ===============================
// GET CODE HISTORY (version list)
// ===============================

export const getCodeHistoryHandler = async (req, res) => {

  try {

    const { roomId } = req.params;

    const room = await findRoomByRoomId(roomId);

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    const history = await getCodeHistory(room.id);

    res.status(200).json({
      success: true,
      history,
    });

  } catch (err) {

    console.error("Get code history error:", err);
    res.status(500).json({ success: false, message: "Server error fetching history" });

  }

};

// ===============================
// RESTORE A SNAPSHOT (sets it as current room code)
// ===============================

export const restoreCodeHandler = async (req, res) => {

  try {

    const { roomId, snapshotId } = req.params;

    const snapshot = await getCodeSnapshotById(snapshotId);

    if (!snapshot) {
      return res.status(404).json({ success: false, message: "Snapshot not found" });
    }

    const updatedRoom = await updateRoomCode(roomId, snapshot.code_snapshot);

    res.status(200).json({
      success: true,
      message: "Code restored successfully",
      room: updatedRoom,
    });

  } catch (err) {

    console.error("Restore code error:", err);
    res.status(500).json({ success: false, message: "Server error restoring code" });

  }

};

