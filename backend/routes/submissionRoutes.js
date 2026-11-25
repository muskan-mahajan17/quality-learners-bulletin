const express = require("express");

const router = express.Router();

const {
  createSubmission,
  getAllSubmissions,
} = require("../controllers/submissionController");

// Create new submission
router.post("/", createSubmission);

// Get all submissions
router.get("/", getAllSubmissions);

module.exports = router;