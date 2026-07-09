const roomUsers = {}
const roomCode = {}

export default function socketHandler (io) {
  io.on('connection', socket => {
    console.log('🟢 User Connected:', socket.id)

    socket.onAny((event, ...args) => {
      console.log('🔥 Event:', event, args)
    })

    // =========================
    // Join Room
    // =========================
    socket.on('join-room', ({ roomId, username }) => {
      socket.join(roomId)

      socket.roomId = roomId
      socket.username = username

      if (!roomUsers[roomId]) {
        roomUsers[roomId] = []
      }

      roomUsers[roomId].push({
        id: socket.id,
        username
      })

      console.log(`${username} joined ${roomId}`)

      // 👇 New user ko current code bhejo
      if (roomCode[roomId]) {
        socket.emit('receive-code', roomCode[roomId])
      }

      // 👇 Users list update
      io.to(roomId).emit('users-list', roomUsers[roomId])
    })

    // =========================
    // Code Change
    // =========================
    socket.on('code-change', ({ roomId, code }) => {
      console.log('📩 Code Received:', code)

      socket.on("typing", ({ roomId, username }) => {

    socket.to(roomId).emit("typing", username);

});

      // Latest code save
      roomCode[roomId] = code

      // Dusre users ko bhejo
      socket.to(roomId).emit('receive-code', code)
    })
    // =========================
    // Chat
    // =========================
    socket.on('send-message', ({ roomId, username, message }) => {
      io.to(roomId).emit('receive-message', {
        username,
        message,
        time: new Date().toLocaleTimeString()
      })
    })

    // =========================
    // Leave Room
    // =========================
    socket.on('leave-room', () => {
      const roomId = socket.roomId

      if (roomId && roomUsers[roomId]) {
        roomUsers[roomId] = roomUsers[roomId].filter(
          user => user.id !== socket.id
        )

        io.to(roomId).emit('users-list', roomUsers[roomId])
      }

      socket.leave(roomId)
    })

    // =========================
    // Disconnect
    // =========================
    socket.on('disconnect', () => {
      console.log('🔴 User Disconnected:', socket.id)

      const roomId = socket.roomId

      if (roomId && roomUsers[roomId]) {
        roomUsers[roomId] = roomUsers[roomId].filter(
          user => user.id !== socket.id
        )

        io.to(roomId).emit('users-list', roomUsers[roomId])
      }
    })
  })
}
