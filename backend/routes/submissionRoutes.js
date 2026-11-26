const express = require("express");
const router = express.Router();

const {
  createSubmission,
  getAllSubmissions,
  getSubmissionById,
  updateSubmissionStatus,
  getSubmissionsByArticleId,
} = require("../controllers/submissionController");

// Create submission
router.post("/", createSubmission);

// Get all submissions
router.get("/", getAllSubmissions);

// Get submission by ID
router.get("/:id", getSubmissionById);

// Update submission status
router.put("/:id/status", updateSubmissionStatus);

// Get submissions by article ID
router.get("/article/:articleId", getSubmissionsByArticleId);

module.exports = router;