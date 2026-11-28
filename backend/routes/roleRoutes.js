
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

router.post("/", verifyToken, verifyAdmin, createRole);

router.get("/", verifyToken, verifyAdmin, getAllRoles);

router.get("/:id/permissions", verifyToken, verifyAdmin, getRolePermissions);

router.put("/:id/permissions", verifyToken, verifyAdmin, assignRolePermissions);

// Get a role by ID
router.get("/:id", verifyToken, verifyAdmin, getRoleById);

// Update a role
router.put("/:id", verifyToken, verifyAdmin, updateRole);

// Delete a role
router.delete("/:id", verifyToken, verifyAdmin, deleteRole);

module.exports = router;
