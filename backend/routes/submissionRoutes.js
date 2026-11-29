
const express = require("express");
const router = express.Router();

const {
  createSubmission,
  getAllSubmissions,
  getSubmissionById,
  updateSubmissionStatus,
  getSubmissionsByArticleId,
  assignReviewer,
  reviewerDecision,
  editorInChiefDecision,
} = require("../controllers/submissionController");

const verifyToken = require("../middleware/authMiddleware");

// Create submission
router.post("/", verifyToken, createSubmission);

// Get all submissions
router.get("/", verifyToken, getAllSubmissions);

// Get submissions by article ID
router.get("/article/:articleId", verifyToken, getSubmissionsByArticleId);

// Assign reviewer
router.post("/:id/assign-reviewer", verifyToken, assignReviewer);

// Submit reviewer decision
router.put("/:id/reviewer-decision", verifyToken, reviewerDecision);

// Submit Editor-in-Chief decision
router.put("/:id/eic-decision", verifyToken, editorInChiefDecision);

// Update submission status
router.put("/:id/status", verifyToken, updateSubmissionStatus);

// Get submission by ID
router.get("/:id", verifyToken, getSubmissionById);

module.exports = router;
