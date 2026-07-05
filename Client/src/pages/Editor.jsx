import { useParams } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import EditorPanel from "../components/EditorPanel";
import Toolbar from "../components/Toolbar";
import Output from "../components/Output";

function Editor() {
  const { roomId } = useParams();

  return (
    <div className="h-screen flex">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <div className="bg-gray-900 text-white p-3">
          <h2>Room ID : {roomId}</h2>
        </div>

        <EditorPanel />

        <Toolbar />

        <Output />
      </div>
    </div>
  );
}

export default Editor;