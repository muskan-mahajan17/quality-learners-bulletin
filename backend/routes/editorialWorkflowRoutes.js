
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
  createWorkflow,
  getAllWorkflows,
  getWorkflowById,
  updateReviewerDecision,
  updateEditorInChiefDecision,
} = require("../controllers/editorialWorkflowController");

// Login required for all workflow APIs
router.use(verifyToken);

router.post("/", createWorkflow);
router.get("/", getAllWorkflows);
router.get("/:id", getWorkflowById);
router.put("/:id/reviewer", updateReviewerDecision);
router.put("/:id/editor-in-chief", updateEditorInChiefDecision);

module.exports = router;
