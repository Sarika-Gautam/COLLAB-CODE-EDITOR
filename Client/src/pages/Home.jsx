import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { FaCode, FaUsers, FaBolt } from "react-icons/fa";

function Home() {
  const navigate = useNavigate();

  const [roomId, setRoomId] = useState("");

  // Create New Room
  const createRoom = () => {
    const id = uuidv4();
    navigate(`/editor/${id}`);
  };

  // Join Existing Room
  const joinRoom = () => {
    if (!roomId.trim()) {
      alert("Please Enter Room ID");
      return;
    }

    navigate(`/editor/${roomId}`);
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center px-5">
      <h1 className="text-6xl font-bold mb-6">
        🚀 Collab Code Editor
      </h1>

      <p className="text-2xl text-gray-400 mb-3">
        Code Together in Real Time
      </p>

      <p className="text-gray-500 text-lg max-w-2xl text-center mb-8">
        Collaborate with your teammates instantly, write code together,
        share your room and execute code live.
      </p>

      <input
        type="text"
        placeholder="Enter Room ID"
        value={roomId}
        onChange={(e) => setRoomId(e.target.value)}
        className="w-96 px-4 py-3 rounded-lg border border-gray-300 text-black outline-none mb-6"
      />

      <div className="flex gap-6">
        <button
          onClick={createRoom}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-semibold transition"
        >
          Create Room
        </button>

        <button
          onClick={joinRoom}
          className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-semibold transition"
        >
          Join Room
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-20">
        <div className="text-center">
          <FaCode className="text-5xl mx-auto text-blue-500" />
          <h3 className="mt-4 text-xl font-semibold">
            Multiple Languages
          </h3>
        </div>

        <div className="text-center">
          <FaUsers className="text-5xl mx-auto text-green-500" />
          <h3 className="mt-4 text-xl font-semibold">
            Real-Time Collaboration
          </h3>
        </div>

        <div className="text-center">
          <FaBolt className="text-5xl mx-auto text-yellow-400" />
          <h3 className="mt-4 text-xl font-semibold">
            Lightning Fast
          </h3>
        </div>
      </div>
    </div>
  );
}

export default Home;