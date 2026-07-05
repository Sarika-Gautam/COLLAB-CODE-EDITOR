import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const protect = async (req, res, next) => {
  try {
    console.log("Authorization Header:", req.headers.authorization);

    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];

      console.log("Token:", token);

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      console.log("Decoded:", decoded);

      const result = await pool.query(
        "SELECT id, name, email, avatar, created_at FROM users WHERE id = $1",
        [decoded.id]
      );

      console.log(result.rows);

      if (result.rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      req.user = result.rows[0];

      next();
    } else {
      return res.status(401).json({
        success: false,
        message: "No Token",
      });
    }
  } catch (err) {
    console.log(err);

    return res.status(401).json({
      success: false,
      message: err.message,
    });
  }
};