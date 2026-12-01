const express = require("express");
const router = express.Router();

const {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
} = require("../controllers/roleController");

const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

// Roles listing is available to authenticated staff/admin, mutations are Admin-only
router.get("/", verifyToken, getAllRoles);
router.get("/:id", verifyToken, verifyAdmin, getRoleById);
router.post("/", verifyToken, verifyAdmin, createRole);
router.put("/:id", verifyToken, verifyAdmin, updateRole);
router.delete("/:id", verifyToken, verifyAdmin, deleteRole);

module.exports = router;
