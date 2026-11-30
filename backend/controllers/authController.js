const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// Login User
const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    const user = await User.findByUsername(username);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    if (user.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        email: user.email,
        department: user.department,
        role: user.role,
        status: user.status,
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// Logout User (frontend clears token; backend confirms session end)
const logoutUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

// Admin Creates a New Role User (password is hashed inside User.create)
const createUserByAdmin = async (req, res) => {
  try {
    const { username, fullName, full_name, email, password, department, role } = req.body;
    const resolvedFullName = fullName || full_name;

    if (!username || !resolvedFullName || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "username, fullName, email, password, and role are required",
      });
    }

    const existing = await User.findByUsername(username.trim());
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Username already exists",
      });
    }

    const result = await User.create({
      username: username.trim(),
      fullName: resolvedFullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      department: department || null,
      role,
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      userId: result.insertId,
    });
  } catch (error) {
    console.error("Create User Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create user",
    });
  }
};

module.exports = { loginUser, logoutUser, createUserByAdmin };