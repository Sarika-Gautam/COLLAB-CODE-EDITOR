import { useEffect, useState } from "react";
import socket from "./services/socket";
import CodeEditor from "./components/CodeEditor";

function App() {
  const [code, setCode] = useState("");

  useEffect(() => {
    console.log("✅ App Mounted");

    // Join Room
    socket.emit("join-room", "TEST123");

    console.log("📤 Join Room Event Sent");

    // Receive Code from Server
    socket.on("receive-code", (newCode) => {
      console.log("📥 Received Code:", newCode);
      setCode(newCode);
    });

    return () => {
      socket.off("receive-code");
    };
  }, []);

  // Send Code to Server
  const handleCodeChange = (newCode) => {
    setCode(newCode);

    console.log("📤 Sending Code:", newCode);

    socket.emit("code-change", {
      roomId: "TEST123",
      code: newCode,
    });
  };

  return (
    <div>
      <CodeEditor
        code={code}
        onCodeChange={handleCodeChange}
      />
    </div>
  );
}

export default App;