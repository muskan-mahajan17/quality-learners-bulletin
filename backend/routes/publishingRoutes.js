const express = require("express");

const router = express.Router();

const {
  createPublishing,
  getAllPublishing,
  updatePublishing,
} = require("../controllers/publishingController");

// Create publishing record
router.post("/", createPublishing);

// Get all publishing records
router.get("/", getAllPublishing);

// Update publishing record
router.put("/:id", updatePublishing);

module.exports = router;