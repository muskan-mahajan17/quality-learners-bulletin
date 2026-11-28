
const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
} = require("../controllers/dashboardController");

const verifyToken = require("../middleware/authMiddleware");
const { verifyAdmin } = require("../middleware/authMiddleware");

// Get dashboard statistics - Admin only
router.get("/stats", verifyToken, verifyAdmin, getDashboardStats);

module.exports = router;
