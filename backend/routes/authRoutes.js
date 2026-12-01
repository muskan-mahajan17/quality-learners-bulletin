const express = require("express");
const router = express.Router();
const {
  loginUser,
  logoutUser,
  getCurrentUser,
  changePassword,
  forgotPasswordRequest,
} = require("../controllers/authController");
const { verifyToken } = require("../middleware/authMiddleware");

router.post("/login", loginUser);
router.post("/forgot-password", forgotPasswordRequest);
router.post("/logout", verifyToken, logoutUser);
router.get("/me", verifyToken, getCurrentUser);
router.post("/change-password", verifyToken, changePassword);

module.exports = router;
