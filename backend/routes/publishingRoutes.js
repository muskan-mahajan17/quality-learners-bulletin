const express = require("express");
const router = express.Router();
const {
  createPublishing,
  getAllPublishing,
  getPublishingById,
  updatePublishingStatus,
  deletePublishing,
} = require("../controllers/publishingController");
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authorization token required",
    });
  }

  try {
    const token = authHeader.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

router.post("/", protect, createPublishing);
router.get("/", protect, getAllPublishing);
router.get("/:id", protect, getPublishingById);
router.put("/:id/status", protect, updatePublishingStatus);
router.delete("/:id", protect, deletePublishing);

module.exports = router;