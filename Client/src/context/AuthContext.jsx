import { createContext, useContext, useState, useEffect } from "react";
import { getProfile } from "../services/api";

// ===============================
// CONTEXT SETUP
// ===============================

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// ===============================
// PROVIDER
// ===============================

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);

  const [token, setToken] = useState(localStorage.getItem("token") || null);

  const [loading, setLoading] = useState(true);

  // -------------------------------
  // ON APP LOAD: restore session if token exists
  // -------------------------------

  useEffect(() => {

    const restoreSession = async () => {

      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {

        const res = await getProfile();

        if (res.success) {
          setUser(res.user);
          setToken(savedToken);
        } else {
          localStorage.removeItem("token");
        }

      } catch {

        localStorage.removeItem("token");

      }

      setLoading(false);

    };

    restoreSession();

  }, []);

  // -------------------------------
  // LOGIN
  // -------------------------------

  const login = (userData, jwtToken) => {

    localStorage.setItem("token", jwtToken);
    setToken(jwtToken);
    setUser(userData);

  };

  // -------------------------------
  // LOGOUT
  // -------------------------------

  const logout = () => {

    localStorage.removeItem("token");
    setToken(null);
    setUser(null);

  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );

};
