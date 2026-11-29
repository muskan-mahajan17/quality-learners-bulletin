
const express = require("express");
const router = express.Router();

const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  resetUserPassword,
} = require("../controllers/userController");

const verifyToken = require("../middleware/authMiddleware");
const { verifyAdmin } = require("../middleware/authMiddleware");

// Update user status - Admin only
router.patch("/:id/status", verifyToken, verifyAdmin, updateUserStatus);

// Reset user password - Admin only
router.patch("/:id/reset-password", verifyToken, verifyAdmin, resetUserPassword);

// Update user - Admin only
router.put("/:id", verifyToken, verifyAdmin, updateUser);

// Get user by ID - Admin only
router.get("/:id", verifyToken, verifyAdmin, getUserById);

// Create new user - Admin only
router.post("/", verifyToken, verifyAdmin, createUser);

// Get all users - Admin only
router.get("/", verifyToken, verifyAdmin, getAllUsers);

module.exports = router;
