function Sidebar() {
  return (
    <div className="w-64 bg-gray-900 text-white p-5 flex flex-col justify-between">
      <div>
        <h2 className="text-2xl font-bold mb-8">
          Room Info
        </h2>

        <p className="mb-4">
          Room ID
        </p>

        <button className="w-full bg-blue-600 py-2 rounded mb-4">
          Copy Room ID
        </button>

        <button className="w-full bg-green-600 py-2 rounded">
          Connected Users
        </button>
      </div>

      <button className="bg-red-600 py-2 rounded">
        Leave Room
      </button>
    </div>
  );
}

export default Sidebar;