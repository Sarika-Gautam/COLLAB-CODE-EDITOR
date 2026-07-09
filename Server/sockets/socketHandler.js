import { findRoomByRoomId, updateRoomCode } from "../models/Room.js";
import { saveMessage } from "../models/Message.js";

// ===============================
// IN-MEMORY ROOM STATE
// ===============================
// roomId -> Map(socketId -> username)
// Kept in memory for speed; DB (room_members) tracks historical membership.

const roomUsers = new Map();

const getUsersInRoom = (roomId) => {

  const usersMap = roomUsers.get(roomId);

  if (!usersMap) return [];

  return Array.from(usersMap.entries()).map(([id, username]) => ({
    id,
    username,
  }));

};

// Debounce map to avoid hammering the DB on every keystroke
const saveTimers = new Map();

const scheduleCodeSave = (roomId, code) => {

  if (saveTimers.has(roomId)) {
    clearTimeout(saveTimers.get(roomId));
  }

  const timer = setTimeout(async () => {

    try {
      await updateRoomCode(roomId, code);
    } catch (err) {
      console.error("Auto-save code error:", err.message);
    }

    saveTimers.delete(roomId);

  }, 1500); // save 1.5s after typing stops

  saveTimers.set(roomId, timer);

};

// ===============================
// MAIN HANDLER
// ===============================

const socketHandler = (io) => {

  io.on("connection", (socket) => {

    console.log(`🔌 Socket connected: ${socket.id}`);

    // -------------------------------
    // JOIN ROOM
    // -------------------------------

    socket.on("join-room", async ({ roomId, username }) => {

      try {

        const room = await findRoomByRoomId(roomId);

        if (!room) {
          socket.emit("room-error", { message: "Room not found" });
          return;
        }

        socket.join(roomId);
        socket.data.roomId = roomId;
        socket.data.username = username;

        if (!roomUsers.has(roomId)) {
          roomUsers.set(roomId, new Map());
        }

        roomUsers.get(roomId).set(socket.id, username);

        // send current code + language snapshot to the joining user
        socket.emit("receive-code", room.code_content || "");
        socket.emit("room-info", { language: room.language });

        // notify others in the room
        socket.to(roomId).emit("user-joined", { username });

        // broadcast updated user list to everyone in the room
        io.to(roomId).emit("users-list", getUsersInRoom(roomId));

      } catch (err) {

        console.error("Join room socket error:", err.message);
        socket.emit("room-error", { message: "Failed to join room" });

      }

    });

    // -------------------------------
    // CODE CHANGE (broadcast + debounced DB save)
    // -------------------------------

    socket.on("code-change", ({ roomId, code }) => {

      socket.to(roomId).emit("receive-code", code);

      scheduleCodeSave(roomId, code);

    });

    // -------------------------------
    // TYPING INDICATOR
    // -------------------------------

    socket.on("typing", ({ roomId, username }) => {

      socket.to(roomId).emit("typing", username);

    });

    // -------------------------------
    // CHAT MESSAGE (broadcast + persist)
    // -------------------------------

    socket.on("send-message", async ({ roomId, username, message, time }) => {

      // broadcast immediately for snappy UX
      io.to(roomId).emit("receive-message", { username, message, time });

      try {

        const room = await findRoomByRoomId(roomId);

        if (room) {
          await saveMessage(room.id, null, username, message);
        }

      } catch (err) {

        console.error("Save message error:", err.message);

      }

    });

    // -------------------------------
    // LEAVE ROOM (explicit)
    // -------------------------------

    socket.on("leave-room", () => {

      handleDisconnect(socket);

    });

    // -------------------------------
    // DISCONNECT (tab close, refresh, network drop)
    // -------------------------------

    socket.on("disconnect", () => {

      handleDisconnect(socket);

    });

    // -------------------------------
    // SHARED CLEANUP LOGIC
    // -------------------------------

    const handleDisconnect = (sock) => {

      const { roomId, username } = sock.data;

      if (!roomId) return;

      const usersMap = roomUsers.get(roomId);

      if (usersMap) {

        usersMap.delete(sock.id);

        if (usersMap.size === 0) {
          roomUsers.delete(roomId);
        }

      }

      sock.leave(roomId);

      // notify remaining users
      sock.to(roomId).emit("user-left", { username });

      io.to(roomId).emit("users-list", getUsersInRoom(roomId));

      sock.data.roomId = null;

      console.log(`🔌 ${username || sock.id} left room ${roomId}`);

    };

  });

};

export default socketHandler;
