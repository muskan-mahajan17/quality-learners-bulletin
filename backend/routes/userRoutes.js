const express = require("express");

const router = express.Router();

const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus
} = require("../controllers/userController");

const verifyToken = require("../middleware/authMiddleware");
//update user status
router.patch("/:id/status", updateUserStatus);

// Update user
router.put("/:id", updateUser);

// Get user by ID
router.get("/:id", getUserById);

// Create new user
router.post("/", createUser);

// Get all users
router.get("/", verifyToken, getAllUsers);

module.exports = router;