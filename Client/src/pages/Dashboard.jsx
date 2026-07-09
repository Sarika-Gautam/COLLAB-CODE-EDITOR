import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createRoomAPI, joinRoomAPI, getMyRoomsAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

function Dashboard() {

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [joinRoomId, setJoinRoomId] = useState("");
  const [newRoomName, setNewRoomName] = useState("");
  const [recentRooms, setRecentRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [error, setError] = useState("");

  // ===============================
  // LOAD RECENT ROOMS ON MOUNT
  // ===============================

  useEffect(() => {

    const fetchRooms = async () => {

      try {

        const res = await getMyRoomsAPI();

        if (res.success) {
          setRecentRooms(res.rooms);
        }

      } catch {

        // silently fail — not critical for dashboard to function

      }

      setLoadingRooms(false);

    };

    fetchRooms();

  }, []);

  // ===============================
  // CREATE ROOM
  // ===============================

  const handleCreateRoom = async () => {

    setError("");
    setLoading(true);

    try {

      const res = await createRoomAPI(newRoomName.trim() || "Untitled Room");

      if (res.success) {
        navigate(`/room/${res.room.room_id}`);
      } else {
        setError(res.message || "Failed to create room");
      }

    } catch (err) {

      setError(err.response?.data?.message || "Something went wrong");

    }

    setLoading(false);

  };

  // ===============================
  // JOIN ROOM
  // ===============================

  const handleJoinRoom = async () => {

    setError("");

    if (!joinRoomId.trim()) {
      setError("Enter a Room ID to join");
      return;
    }

    setLoading(true);

    try {

      const res = await joinRoomAPI(joinRoomId.trim().toUpperCase());

      if (res.success) {
        navigate(`/room/${res.room.room_id}`);
      } else {
        setError(res.message || "Room not found");
      }

    } catch (err) {

      setError(err.response?.data?.message || "Room not found");

    }

    setLoading(false);

  };

  // ===============================
  // LOGOUT
  // ===============================

  const handleLogout = () => {

    logout();
    navigate("/login");

  };

  return (
    <div className="dashboard-page">

      {/* Top bar */}

      <div className="dashboard-topbar">

        <h1 className="dashboard-logo">💻 CodeSync</h1>

        <div className="topbar-right">

          <button className="profile-link-btn" onClick={() => navigate("/profile")}>
            👤 {user?.username}
          </button>

          <button className="logout-btn" onClick={handleLogout}>
            🔒 Logout
          </button>

        </div>

      </div>

      <div className="dashboard-content">

        <h2 className="welcome-text">
          Welcome, {user?.username} 👋
        </h2>

        {error && <div className="dashboard-error">{error}</div>}

        {/* Create / Join cards */}

        <div className="action-cards">

          <div className="action-card">

            <h3>✨ Create Room</h3>
            <p className="action-desc">Start a new collaborative session</p>

            <input
              type="text"
              placeholder="Room name (optional)"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              className="dashboard-input"
            />

            <button
              className="primary-btn"
              onClick={handleCreateRoom}
              disabled={loading}
            >
              {loading ? "Creating..." : "Create Room"}
            </button>

          </div>

          <div className="action-card">

            <h3>🔑 Join Room</h3>
            <p className="action-desc">Enter a room code to join</p>

            <input
              type="text"
              placeholder="Room ID (e.g. AB12CD)"
              value={joinRoomId}
              onChange={(e) => setJoinRoomId(e.target.value)}
              className="dashboard-input"
            />

            <button
              className="secondary-btn"
              onClick={handleJoinRoom}
              disabled={loading}
            >
              {loading ? "Joining..." : "Join Room"}
            </button>

          </div>

        </div>

        {/* Recent rooms */}

        <div className="recent-rooms-section">

          <h3 className="section-heading">🕘 Recent Rooms</h3>

          {
            loadingRooms ? (

              <p className="empty-state">Loading...</p>

            ) : recentRooms.length === 0 ? (

              <p className="empty-state">No rooms yet — create or join one above.</p>

            ) : (

              <div className="recent-rooms-list">

                {
                  recentRooms.map((room) => (

                    <div
                      key={room.id}
                      className="recent-room-card"
                      onClick={() => navigate(`/room/${room.room_id}`)}
                    >

                      <div>
                        <p className="room-card-name">{room.room_name}</p>
                        <p className="room-card-id">{room.room_id}</p>
                      </div>

                      <span className="room-card-lang">{room.language}</span>

                    </div>

                  ))
                }

              </div>

            )
          }

        </div>

      </div>

    </div>
  );

}

export default Dashboard;
