import Editor from "@monaco-editor/react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import socket from "../services/socket";

function EditorPanel() {

  const { roomId } = useParams();

  const [code, setCode] = useState("// Start Coding...");

  useEffect(() => {

    socket.connect();

    socket.emit("join-room", {
      roomId,
      username: localStorage.getItem("username") || "Guest",
    });

    socket.on("receive-code", (newCode) => {
      setCode(newCode);
    });

    return () => {
      socket.off("receive-code");
    };

  }, [roomId]);

  const handleCodeChange = (value) => {

    const newCode = value || "";

    setCode(newCode);

    socket.emit("code-change", {
      roomId,
      code: newCode,
    });

  };

  return (
    <div className="flex-1">
      <Editor
        height="100%"
        language="javascript"
        theme="vs-dark"
        value={code}
        onChange={handleCodeChange}
      />
    </div>
  );

}

export default EditorPanel;