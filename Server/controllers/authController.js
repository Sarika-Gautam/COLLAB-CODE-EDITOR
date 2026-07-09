import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

import {
  createUser,
  findUserByEmail,
  findUserByUsername,
  findUserById,
} from "../models/User.js";

dotenv.config();

// ===============================
// REGISTER
// ===============================

export const register = async (req, res) => {

  try {

    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existingEmail = await findUserByEmail(email);

    if (existingEmail) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    const existingUsername = await findUserByUsername(username);

    if (existingUsername) {
      return res.status(409).json({ success: false, message: "Username already taken" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await createUser(username, email, passwordHash);

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user,
    });

  } catch (err) {

    console.error("Register error:", err);
    res.status(500).json({ success: false, message: "Server error during registration" });

  }

};

// ===============================
// LOGIN
// ===============================

export const login = async (req, res) => {

  try {

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });

  } catch (err) {

    console.error("Login error:", err);
    res.status(500).json({ success: false, message: "Server error during login" });

  }

};

// ===============================
// GET PROFILE (protected)
// ===============================

export const getProfile = async (req, res) => {

  try {

    const userId = req.user.id;

    const user = await findUserById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      user,
    });

  } catch (err) {

    console.error("Get profile error:", err);
    res.status(500).json({ success: false, message: "Server error fetching profile" });

  }

};
;