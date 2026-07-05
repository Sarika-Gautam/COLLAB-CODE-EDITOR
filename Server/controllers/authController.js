import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import generateToken from "../utils/generateToken.js";

// =======================
// Register User
// =======================
export const registerUser = async (req, res) => {
  try {
    console.log("Register Request Body:", req.body);

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    // Check if user already exists
    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const result = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, avatar, created_at`,
      [name, email, hashedPassword]
    );

    const user = result.rows[0];

    res.status(201).json({
      success: true,
      message: "User Registered Successfully",
      token: generateToken(user.id),
      user,
    });

  } catch (error) {
    console.log("========== REGISTER ERROR ==========");
    console.error(error);
    console.log("===================================");

    res.status(500).json({
      success: false,
      message: error.message || "Unknown Error",
      error: String(error),
    });
  }
};

// =======================
// Login User
// =======================
export const loginUser = async (req, res) => {
  try {
    console.log("Login Request Body:", req.body);

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid Email or Password",
      });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid Email or Password",
      });
    }

    delete user.password;

    res.status(200).json({
      success: true,
      message: "Login Successful",
      token: generateToken(user.id),
      user,
    });

  } catch (error) {
    console.log("========== LOGIN ERROR ==========");
    console.error(error);
    console.log("================================");

    res.status(500).json({
      success: false,
      message: error.message || "Unknown Error",
      error: String(error),
    });
  }
};

// =======================
// Current User
// =======================
export const getCurrentUser = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    console.log("========== GET USER ERROR ==========");
    console.error(error);
    console.log("====================================");

    res.status(500).json({
      success: false,
      message: error.message || "Unknown Error",
      error: String(error),
    });
  }
};