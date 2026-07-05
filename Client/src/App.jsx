import { useEffect } from "react";
import socket from "./services/socket";

function App() {

    useEffect(() => {

        socket.emit("join-room", "TEST123");

        setTimeout(() => {

            socket.emit("code-change", {
                roomId: "TEST123",
                code: "console.log('Hello');"
            });

        }, 3000);

    }, []);

    return (
        <h1>Socket Testing</h1>
    );
}

export default App;