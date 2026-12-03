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

const { verifyToken, verifyAdmin, authorizeRoles } = require("../middleware/authMiddleware");

router.get(
  "/staff-list",
  verifyToken,
  authorizeRoles(
    "System Administrator",
    "Editorial Coordinator",
    "Contributor / Author",
    "Section Editor",
    "Technical Reviewer",
    "Fact Checker",
    "Editor-in-Chief",
    "Graphics & Design Editor",
    "Final Publication Approver"
  ),
  getAllUsers
);

router.patch("/:id/status", verifyToken, verifyAdmin, updateUserStatus);
router.patch("/:id/reset-password", verifyToken, verifyAdmin, resetUserPassword);
router.put("/:id", verifyToken, verifyAdmin, updateUser);
router.get("/:id", verifyToken, verifyAdmin, getUserById);
router.post("/", verifyToken, verifyAdmin, createUser);
router.get("/", verifyToken, verifyAdmin, getAllUsers);

module.exports = router;
