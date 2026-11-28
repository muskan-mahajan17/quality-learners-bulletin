
const express = require("express");
const router = express.Router();

const {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  assignRolePermissions,
  getRolePermissions,
} = require("../controllers/roleController");

const verifyToken = require("../middleware/authMiddleware");
const { verifyAdmin } = require("../middleware/authMiddleware");

// Create a new role - Admin only
router.post("/", verifyToken, verifyAdmin, createRole);

// Get all roles - Admin only
router.get("/", verifyToken, verifyAdmin, getAllRoles);

// Assign permissions to a role - Admin only
router.put(
  "/:id/permissions",
  verifyToken,
  verifyAdmin,
  assignRolePermissions
);

// Get permissions assigned to a role - Admin only
router.get(
  "/:id/permissions",
  verifyToken,
  verifyAdmin,
  getRolePermissions
);

// Get a role by ID - Admin only
router.get("/:id", verifyToken, verifyAdmin, getRoleById);

// Update a role - Admin only
router.put("/:id", verifyToken, verifyAdmin, updateRole);

// Delete a role - Admin only
router.delete("/:id", verifyToken, verifyAdmin, deleteRole);

module.exports = router;
