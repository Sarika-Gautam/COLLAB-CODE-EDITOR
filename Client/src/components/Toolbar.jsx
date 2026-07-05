function Toolbar() {
  return (
    <div className="bg-gray-700 p-4 flex gap-4">
      <select className="bg-white text-black px-3 py-2 rounded">
        <option>JavaScript</option>
        <option>Python</option>
        <option>C++</option>
        <option>Java</option>
      </select>

      <select className="bg-white text-black px-3 py-2 rounded">
        <option>Dark</option>
        <option>Light</option>
      </select>

      <button className="bg-green-600 px-5 rounded">
        Run Code
      </button>
    </div>
  );
}

export default Toolbar;