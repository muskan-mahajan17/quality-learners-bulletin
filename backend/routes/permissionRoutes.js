
const express = require("express");
const router = express.Router();

const {
  createPermission,
  getAllPermissions,
  getPermissionById,
  updatePermission,
  deletePermission,
} = require("../controllers/permissionController");

// Create a new permission
router.post("/", createPermission);

// Get all permissions
router.get("/", getAllPermissions);

// Get a permission by ID
router.get("/:id", getPermissionById);

// Update a permission
router.put("/:id", updatePermission);

// Delete a permission
router.delete("/:id", deletePermission);

module.exports = router;
