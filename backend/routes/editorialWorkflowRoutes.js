const express = require("express");
const router = express.Router();

const {
  createWorkflow,
  getAllWorkflows,
  getWorkflowById,
  updateReviewerDecision,
  updateEditorInChiefDecision,
} = require("../controllers/editorialWorkflowController");

// Create workflow
router.post("/", createWorkflow);

// Get all workflows
router.get("/", getAllWorkflows);

// Get workflow by ID
router.get("/:id", getWorkflowById);

// Update reviewer decision
router.put("/:id/reviewer", updateReviewerDecision);

// Update Editor-in-Chief decision
router.put("/:id/editor-in-chief", updateEditorInChiefDecision);

module.exports = router;