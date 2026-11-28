
const express = require("express");
const router = express.Router();

const {
  createPermission,
  getAllPermissions,
  getPermissionById,
  updatePermission,
  deletePermission,
} = require("../controllers/permissionController");

const verifyToken = require("../middleware/authMiddleware");
const { verifyAdmin } = require("../middleware/authMiddleware");

// Create a new permission - Admin only
router.post("/", verifyToken, verifyAdmin, createPermission);

// Get all permissions - Admin only
router.get("/", verifyToken, verifyAdmin, getAllPermissions);

// Get a permission by ID - Admin only
router.get("/:id", verifyToken, verifyAdmin, getPermissionById);

// Update a permission - Admin only
router.put("/:id", verifyToken, verifyAdmin, updatePermission);

// Delete a permission - Admin only
router.delete("/:id", verifyToken, verifyAdmin, deletePermission);

module.exports = router;
