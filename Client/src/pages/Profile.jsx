import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, getMyRoomsAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Profile.css";

function Profile() {

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [profileData, setProfileData] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchData = async () => {

      try {

        const [profileRes, roomsRes] = await Promise.all([
          getProfile(),
          getMyRoomsAPI(),
        ]);

        if (profileRes.success) {
          setProfileData(profileRes.user);
        }

        if (roomsRes.success) {
          setRooms(roomsRes.rooms);
        }

      } catch {

        // fall back to auth context user if API fails

      }

      setLoading(false);

    };

    fetchData();

  }, []);

  const handleLogout = () => {

    logout();
    navigate("/login");

  };

  const displayUser = profileData || user;

  return (
    <div className="profile-page">

      <div className="profile-topbar">

        <button className="back-btn" onClick={() => navigate("/dashboard")}>
          ← Back to Dashboard
        </button>

      </div>

      <div className="profile-content">

        <div className="profile-card">

          <div className="profile-avatar">
            {displayUser?.username?.charAt(0).toUpperCase() || "?"}
          </div>

          <h2 className="profile-username">{displayUser?.username}</h2>
          <p className="profile-email">{displayUser?.email}</p>

          {
            displayUser?.created_at && (
              <p className="profile-joined">
                Joined on {new Date(displayUser.created_at).toLocaleDateString()}
              </p>
            )
          }

          <div className="profile-stats">

            <div className="stat-box">
              <span className="stat-number">{loading ? "-" : rooms.length}</span>
              <span className="stat-label">Rooms</span>
            </div>

          </div>

          <button className="logout-full-btn" onClick={handleLogout}>
            🔒 Logout
          </button>

        </div>

        <div className="profile-rooms-card">

          <h3 className="section-heading">Your Rooms</h3>

          {
            loading ? (

              <p className="empty-state">Loading...</p>

            ) : rooms.length === 0 ? (

              <p className="empty-state">You haven't joined any rooms yet.</p>

            ) : (

              <div className="profile-rooms-list">

                {
                  rooms.map((room) => (

                    <div
                      key={room.id}
                      className="profile-room-item"
                      onClick={() => navigate(`/room/${room.room_id}`)}
                    >
                      <span>{room.room_name}</span>
                      <span className="profile-room-id">{room.room_id}</span>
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

export default Profile;
