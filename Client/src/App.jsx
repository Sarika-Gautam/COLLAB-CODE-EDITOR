import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./App.css";

import socket from "./services/socket";
import { runCode, saveCodeAPI, loadCodeAPI } from "./services/api";
import CodeEditor from "./components/CodeEditor";
import AIPanel from "./components/AIPanel";
import { useAuth } from "./context/AuthContext";

function App() {

  // ===============================
  // AUTH
  // ===============================

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { roomId: urlRoomId } = useParams();

  // ===============================
  // STATES
  // ===============================

  const [username, setUsername] = useState(user?.username || "");
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [users, setUsers] = useState([]);

  const [code, setCode] = useState(
`// Welcome to CodeSync 🚀

console.log("Happy Coding!");
`
  );

  const [language, setLanguage] = useState("javascript");
  const [languageId, setLanguageId] = useState(63);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState("");

  const [rightTab, setRightTab] = useState("chat");

  // ===============================
  // CREATE ROOM
  // ===============================

  const createRoom = () => {
    const id = Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase();

    setRoomId(id);
  };

  // ===============================
  // COPY ROOM ID
  // ===============================

  const handleCopyRoom = () => {
    navigator.clipboard.writeText(roomId);
    alert("Room ID Copied!");
  };

  // ===============================
  // SAVE CODE
  // ===============================

  const handleSave = async () => {

    try {

      const res = await saveCodeAPI(roomId, code);

      if (res.success) {
        alert("Code Saved!");
      } else {
        alert(res.message || "Save failed");
      }

    } catch {

      alert("Save failed. Check your connection.");

    }

  };

  // ===============================
  // DOWNLOAD CODE
  // ===============================

  const handleDownload = () => {
    const blob = new Blob([code], {
      type: "text/plain",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = `code.${language}`;
    a.click();

    URL.revokeObjectURL(url);
  };

  // ===============================
  // AUTO-JOIN FROM URL (Dashboard → /room/:roomId)
  // ===============================

  useEffect(() => {

    if (urlRoomId && username.trim() && !joined && !joining) {

      setRoomId(urlRoomId);
      setJoining(true);

      if (!socket.connected) {
        socket.connect();
      }

      socket.emit("join-room", {
        roomId: urlRoomId,
        username,
      });

      setTimeout(() => {
        setJoined(true);
        setJoining(false);
      }, 500);

    }

  }, [urlRoomId, username]);

  // ===============================
  // JOIN ROOM
  // ===============================

  const joinRoom = () => {
    if (!username.trim()) {
      alert("Enter Username");
      return;
    }

    if (!roomId.trim()) {
      alert("Enter Room ID");
      return;
    }

    setJoining(true);

    if (!socket.connected) {
      socket.connect();
    }

    socket.emit("join-room", {
      roomId,
      username,
    });

    setTimeout(() => {
      setJoined(true);
      setJoining(false);
    }, 500);
  };

  // ===============================
  // LOGOUT (full app logout)
  // ===============================

  const handleLogout = () => {

    socket.emit("leave-room");
    socket.disconnect();

    logout();
    navigate("/login");

  };

  // ===============================
  // LEAVE ROOM
  // ===============================

  const handleLeaveRoom = () => {
    socket.emit("leave-room");
    socket.disconnect();

    setJoined(false);
    setUsers([]);
    setMessages([]);
    setTypingUser("");
    setOutput("");
    setCode(`// Welcome to CodeSync 🚀

console.log("Happy Coding!");
`);

    navigate("/dashboard");
  };

  // ===============================
  // SEND CHAT MESSAGE
  // ===============================

  const sendMessage = () => {
    if (!message.trim()) return;

    socket.emit("send-message", {
      roomId,
      username,
      message,
      time: new Date().toLocaleTimeString(),
    });

    setMessage("");
  };

  // ===============================
  // CODE CHANGE
  // ===============================

  const handleCodeChange = (newCode) => {
    setCode(newCode);

    socket.emit("code-change", {
      roomId,
      code: newCode,
    });

    socket.emit("typing", {
      roomId,
      username,
    });
  };

  // ===============================
  // RUN CODE
  // ===============================

  const handleRunCode = async () => {
    setLoading(true);
    setOutput("");

    try {
      const result = await runCode(code, languageId);

      if (result.success) {
        const res = result.result;

        setOutput(
          res.stdout ||
          res.stderr ||
          res.compile_output ||
          res.message ||
          "No Output"
        );
      } else {
        setOutput(result.message);
      }
    } catch {
      setOutput("Execution Failed");
    }

    setLoading(false);
  };

  // ===============================
  // SOCKET EVENTS
  // ===============================

  useEffect(() => {
    if (!joined) return;

    // NOTE: initial code now arrives via the "receive-code" socket event
    // right after join-room (server sends the saved room.code_content).

    socket.on("receive-code", (newCode) => {
      setCode(newCode);
    });

    socket.on("users-list", (list) => {
      setUsers(list);
    });

    socket.on("receive-message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("typing", (typingUsername) => {
      if (typingUsername !== username) {
        setTypingUser(typingUsername);

        setTimeout(() => {
          setTypingUser("");
        }, 1200);
      }
    });

    return () => {
      socket.off("receive-code");
      socket.off("users-list");
      socket.off("receive-message");
      socket.off("typing");
    };
  }, [joined]);

  // =====================================
  // JOIN SCREEN
  // =====================================

  if (!joined) {
    return (
      <div className="join-page">
        <div className="join-card">

          <h1 className="logo">
            💻 CodeSync Pro
          </h1>

          <p className="subtitle">
            Real-Time Collaborative Code Editor
          </p>

          <input
            type="text"
            placeholder="👤 Enter Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="join-input"
          />

          <input
            type="text"
            placeholder="🔑 Enter Room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="join-input"
          />

          <button
            className="join-btn"
            onClick={joinRoom}
            disabled={joining}
          >
            {joining ? "Joining..." : "🚀 Join Room"}
          </button>

          <button
            className="create-btn"
            onClick={createRoom}
          >
            ✨ Create New Room
          </button>

          <p className="footer-text">
            Share your Room ID with your teammates and start coding together.
          </p>

        </div>
      </div>
    );
  }

  // =====================================
  // MAIN EDITOR SCREEN
  // =====================================

  return (
    <div className="app-container">

      {/* ================= LEFT SIDEBAR ================= */}

      <aside className="sidebar">

        <h2 className="sidebar-logo">
          ⚡ CodeSync
        </h2>

        {/* Room Card */}

        <div className="room-card">

          <p className="room-title">
            Room ID
          </p>

          <div className="room-row">

            <span className="room-id">
              {roomId}
            </span>

            <button
              onClick={handleCopyRoom}
              className="copy-btn"
            >
              📋
            </button>

          </div>

        </div>

        {/* Users */}

        <div className="users-wrapper">

          <h3 className="users-heading">
            👥 Connected Users ({users.length})
          </h3>

          <div className="users-list">

            {
              users.length === 0 ? (

                <p className="empty-users">
                  Waiting for users...
                </p>

              ) : (

                users.map((user, index) => (

                  <div
                    key={user.id || index}
                    className="user-card"
                  >

                    <div className="online-dot"></div>

                    <span>
                      {user.username}
                    </span>

                  </div>

                ))

              )
            }

          </div>

        </div>

        {/* Leave */}

        <button
          onClick={handleLeaveRoom}
          className="leave-btn"
        >
          🚪 Leave Room
        </button>

        {/* Logout */}

        <button
          onClick={handleLogout}
          className="leave-btn"
        >
          🔒 Logout {user?.username ? `(${user.username})` : ""}
        </button>

      </aside>

      {/* ================= RIGHT SECTION ================= */}

      <section className="main-section">

        {/* ================= TOP TOOLBAR ================= */}

        <div className="toolbar">

          <div className="toolbar-left">

            <select
              value={language}
              onChange={(e) => {

                const lang = e.target.value;

                setLanguage(lang);

                if (lang === "javascript") setLanguageId(63);
                if (lang === "cpp") setLanguageId(54);
                if (lang === "python") setLanguageId(71);
                if (lang === "java") setLanguageId(62);

              }}
              className="language-select"
            >

              <option value="javascript">JavaScript</option>

              <option value="cpp">C++</option>

              <option value="python">Python</option>

              <option value="java">Java</option>

            </select>

          </div>

          <div className="toolbar-right">

            <button
              className="save-btn"
              onClick={handleSave}
            >
              💾 Save
            </button>

            <button
              className="download-btn"
              onClick={handleDownload}
            >
              📥 Download
            </button>

            <button
              className="run-btn"
              onClick={handleRunCode}
            >
              {loading ? "Running..." : "▶ Run"}
            </button>

          </div>

        </div>

        {/* ================= WORKSPACE ================= */}

        <div className="workspace">

          {/* ================= EDITOR ================= */}

          <div className="editor-section">

            <div className="editor-wrapper">

              <CodeEditor
                code={code}
                language={language}
                onCodeChange={handleCodeChange}
              />

            </div>

            {
              typingUser && (

                <div className="typing-bar">

                  ✍ {typingUser} is typing...

                </div>

              )
            }

          </div>

          {/* ================= RIGHT PANEL ================= */}

          <div className="right-panel">

            {/* ================= OUTPUT ================= */}

            <div className="output-panel">

              <div className="panel-header">
                ⚡ Output
              </div>

              <div className="output-body">

                {
                  output ? (

                    <pre className="output-text">
                      {output}
                    </pre>

                  ) : (

                    <span className="output-placeholder">
                      ▶ Click Run to execute your code...
                    </span>

                  )
                }

              </div>

            </div>

            {/* ================= CHAT / AI TABS ================= */}

            <div className="right-tabs">

              <button
                className={rightTab === "chat" ? "right-tab active" : "right-tab"}
                onClick={() => setRightTab("chat")}
              >
                💬 Chat
              </button>

              <button
                className={rightTab === "ai" ? "right-tab active" : "right-tab"}
                onClick={() => setRightTab("ai")}
              >
                🤖 AI Assistant
              </button>

            </div>

            {
              rightTab === "ai" ? (

                <AIPanel code={code} language={language} />

              ) : (

            <div className="chat-panel">

              <div className="panel-header">
                💬 Room Chat
              </div>

              <div className="chat-messages">

                {
                  messages.length === 0 ? (

                    <p className="empty-chat">
                      No messages yet...
                    </p>

                  ) : (

                    messages.map((msg, index) => (

                      <div
                        key={index}
                        className={
                          msg.username === username
                            ? "my-message"
                            : "other-message"
                        }
                      >

                        <div className="chat-info">

                          <b>{msg.username}</b>

                          <span>{msg.time}</span>

                        </div>

                        <div className="chat-text">
                          {msg.message}
                        </div>

                      </div>

                    ))

                  )
                }

              </div>

              <div className="chat-input-box">

                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {

                    if (e.key === "Enter") {

                      sendMessage();

                    }

                  }}
                  placeholder="Type message..."
                  className="chat-input"
                />

                <button
                  onClick={sendMessage}
                  className="send-btn"
                >
                  Send
                </button>

              </div>

            </div>

              )
            }

          </div>

        </div>

      </section>

    </div>
  );
}

export default App;
