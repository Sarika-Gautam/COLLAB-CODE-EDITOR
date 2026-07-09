import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ===============================
// PROTECTED ROUTE WRAPPER
// ===============================
// Wrap any page that requires login:
// <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

function ProtectedRoute({ children }) {

  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f172a",
        color: "#94a3b8",
      }}>
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;

}

export default ProtectedRoute;
