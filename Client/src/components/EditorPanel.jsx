import Editor from "@monaco-editor/react";
import { useState } from "react";

function EditorPanel() {
  const [code, setCode] = useState("// Start Coding...");

  return (
    <div className="flex-1">
      <Editor
        height="100%"
        defaultLanguage="javascript"
        theme="vs-dark"
        value={code}
        onChange={(value) => setCode(value)}
      />
    </div>
  );
}

export default EditorPanel;