import axios from "axios";

// ===============================
// AXIOS INSTANCE
// ===============================

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});
// -------------------------------
// AUTO-ATTACH JWT TOKEN TO EVERY REQUEST
// -------------------------------

api.interceptors.request.use((config) => {

  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;

});

// -------------------------------
// AUTO-LOGOUT ON 401/403 (expired/invalid token)
// -------------------------------

api.interceptors.response.use(
  (response) => response,
  (error) => {

    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem("token");
      // full reload sends user back to login via ProtectedRoute
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);

  }
);

// ===============================
// AUTH APIS
// ===============================

export const registerUser = async (username, email, password) => {

  const res = await api.post("/auth/register", { username, email, password });
  return res.data;

};

export const loginUser = async (email, password) => {

  const res = await api.post("/auth/login", { email, password });
  return res.data;

};

export const getProfile = async () => {

  const res = await api.get("/auth/profile");
  return res.data;

};

// ===============================
// ROOM APIS
// ===============================

export const createRoomAPI = async (roomName) => {

  const res = await api.post("/rooms/create", { roomName });
  return res.data;

};

export const joinRoomAPI = async (roomId) => {

  const res = await api.post(`/rooms/join/${roomId}`);
  return res.data;

};

export const getRoomAPI = async (roomId) => {

  const res = await api.get(`/rooms/${roomId}`);
  return res.data;

};

export const getMyRoomsAPI = async () => {

  const res = await api.get("/rooms/my-rooms");
  return res.data;

};

// ===============================
// CODE SAVE / HISTORY APIS
// ===============================

export const saveCodeAPI = async (roomId, code) => {

  const res = await api.post(`/rooms/${roomId}/save-code`, { code });
  return res.data;

};

export const loadCodeAPI = async (roomId) => {

  const res = await api.get(`/rooms/${roomId}/load-code`);
  return res.data;

};

export const getCodeHistoryAPI = async (roomId) => {

  const res = await api.get(`/rooms/${roomId}/history`);
  return res.data;

};

export const restoreCodeAPI = async (roomId, snapshotId) => {

  const res = await api.post(`/rooms/${roomId}/restore/${snapshotId}`);
  return res.data;

};

// ===============================
// CODE EXECUTION (Judge0) — Phase 4, kept here for later
// ===============================

export const runCode = async (code, languageId) => {

  try {

    const res = await api.post("/execute", { code, languageId });
    return res.data;

  } catch (err) {

    return {
      success: false,
      message: err.response?.data?.message || "Execution failed",
    };

  }

};

// ===============================
// AI FEATURES
// ===============================

export const explainCodeAPI = async (code, language) => {

  const res = await api.post("/ai/explain", { code, language });
  return res.data;

};

export const reviewCodeAPI = async (code, language) => {

  const res = await api.post("/ai/review", { code, language });
  return res.data;

};

export const fixCodeAPI = async (code, language) => {

  const res = await api.post("/ai/fix", { code, language });
  return res.data;

};

export const optimizeCodeAPI = async (code, language) => {

  const res = await api.post("/ai/optimize", { code, language });
  return res.data;

};

export const complexityAPI = async (code, language) => {

  const res = await api.post("/ai/complexity", { code, language });
  return res.data;

};

export default api;
