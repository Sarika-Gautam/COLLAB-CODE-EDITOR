export default function socketHandler(io) {

    io.on("connection", (socket) => {

        console.log("🟢 User Connected:", socket.id);

        socket.on("join-room", (roomId) => {

            socket.join(roomId);

            console.log(`${socket.id} joined ${roomId}`);

        });

        socket.on("code-change", ({ roomId, code }) => {
            console.log("📩 Code Received:", code);

            socket.to(roomId).emit("receive-code", code);

        });

        socket.on("disconnect", () => {

            console.log("🔴 User Disconnected:", socket.id);

        });

    });

}