const express = require("express");
const router = express.Router();

const {
  createPublishing,
  getAllPublishing,
  getPublishingById,
  updatePublishingStatus,
  deletePublishing,
} = require("../controllers/publishingController");

// Create publishing record
router.post("/", createPublishing);

// Get all publishing records
router.get("/", getAllPublishing);

// Get publishing record by ID
router.get("/:id", getPublishingById);

// Update publishing status
router.put("/:id/status", updatePublishingStatus);

// Delete publishing record
router.delete("/:id", deletePublishing);

module.exports = router;