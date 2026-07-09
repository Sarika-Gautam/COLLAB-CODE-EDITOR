import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// ===============================
// VERIFY JWT TOKEN
// ===============================

const authMiddleware = (req, res, next) => {

  const authHeader = req.headers["authorization"];

  const token = authHeader && authHeader.split(" ")[1]; // "Bearer <token>"

  if (!token) {
    return res.status(401).json({ success: false, message: "No token provided" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {

    if (err) {
      return res.status(403).json({ success: false, message: "Invalid or expired token" });
    }

    req.user = decoded; // { id, username, email }
    next();

  });

};

export default authMiddleware;
