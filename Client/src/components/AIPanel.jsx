import { useState } from "react";
import {
  explainCodeAPI,
  reviewCodeAPI,
  fixCodeAPI,
  optimizeCodeAPI,
  complexityAPI,
} from "../services/api";
import "./AIPanel.css";

function AIPanel({ code, language }) {

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState("");
  const [error, setError] = useState("");

  const runAction = async (actionFn, label) => {

    if (!code || !code.trim()) {
      setError("Write some code first!");
      return;
    }

    setError("");
    setLoading(true);
    setActiveAction(label);
    setResult("");

    try {

      const res = await actionFn(code, language);

      if (res.success) {
        setResult(res.result);
      } else {
        setError(res.message || "Something went wrong");
      }

    } catch (err) {

      setError(err.response?.data?.message || "AI request failed");

    }

    setLoading(false);

  };

  return (
    <div className="ai-panel">

      <div className="panel-header">
        🤖 AI Assistant
      </div>

      <div className="ai-actions">

        <button
          className="ai-action-btn"
          onClick={() => runAction(explainCodeAPI, "Explain")}
          disabled={loading}
        >
          🤖 Explain
        </button>

        <button
          className="ai-action-btn"
          onClick={() => runAction(reviewCodeAPI, "Review")}
          disabled={loading}
        >
          🤖 Review
        </button>

        <button
          className="ai-action-btn"
          onClick={() => runAction(fixCodeAPI, "Fix")}
          disabled={loading}
        >
          🤖 Fix
        </button>

        <button
          className="ai-action-btn"
          onClick={() => runAction(optimizeCodeAPI, "Optimize")}
          disabled={loading}
        >
          🤖 Optimize
        </button>

        <button
          className="ai-action-btn"
          onClick={() => runAction(complexityAPI, "Complexity")}
          disabled={loading}
        >
          🤖 Complexity
        </button>

      </div>

      <div className="ai-result-body">

        {
          loading ? (

            <p className="ai-loading">🤖 Thinking ({activeAction})...</p>

          ) : error ? (

            <p className="ai-error">{error}</p>

          ) : result ? (

            <pre className="ai-result-text">{result}</pre>

          ) : (

            <p className="ai-placeholder">
              Select an action above to get AI help with your code.
            </p>

          )
        }

      </div>

    </div>
  );

}

export default AIPanel;
