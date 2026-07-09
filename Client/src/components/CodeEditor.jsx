import Editor from "@monaco-editor/react";

function CodeEditor({ code, language, onCodeChange }) {
  return (
    <Editor
      height="100vh"
      language={language}
      value={code}
      theme="vs-dark"
      onChange={(value) => onCodeChange(value || "")}
      options={{
        fontSize: 15,
        fontFamily: "Consolas",
        minimap: {
          enabled: true,
        },
        automaticLayout: true,
        scrollBeyondLastLine: false,
        wordWrap: "on",
        cursorBlinking: "smooth",
        smoothScrolling: true,
        cursorSmoothCaretAnimation: "on",
        roundedSelection: true,
        padding: {
          top: 15,
        },
        tabSize: 2,
        renderLineHighlight: "all",
        bracketPairColorization: {
          enabled: true,
        },
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
      }}
    />
  );
}

export default CodeEditor;