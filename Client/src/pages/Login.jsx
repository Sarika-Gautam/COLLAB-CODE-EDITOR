import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

function Login() {

  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {

    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);

    try {

      const res = await loginUser(email, password);

      if (res.success) {
        localStorage.setItem("username", res.user.username);
        login(res.user, res.token);
        navigate("/dashboard");
      } else {
        setError(res.message || "Login failed");
      }

    } catch (err) {

      setError(err.response?.data?.message || "Something went wrong. Try again.");

    }

    setLoading(false);

  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <h1 className="auth-logo">💻 CodeSync</h1>
        <p className="auth-subtitle">Welcome back! Login to continue.</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="auth-input"
          />

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

      </div>
    </div>
  );

}

export default Login;
