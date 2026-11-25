const express = require("express");

const router = express.Router();

const {
  createWorkflowAction,
  getAllWorkflowActions,
  getWorkflowByArticle,
} = require("../controllers/editorialWorkflowController");

// Create a workflow action
router.post("/", createWorkflowAction);

// Get all workflow actions
router.get("/", getAllWorkflowActions);

// Get workflow history of a particular article
router.get("/article/:articleId", getWorkflowByArticle);

module.exports = router;