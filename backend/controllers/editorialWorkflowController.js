const Workflow = require("../models/EditorialWorkflow");

// Create workflow
const createWorkflow = async (req, res) => {
  try {
    const { submission_id } = req.body;

    if (!submission_id) {
      return res.status(400).json({
        success: false,
        message: "Submission ID is required",
      });
    }

    const workflowId = await Workflow.createWorkflow(req.body);

    res.status(201).json({
      success: true,
      message: "Editorial workflow created successfully",
      workflowId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all workflows
const getAllWorkflows = async (req, res) => {
  try {
    const workflows = await Workflow.getAllWorkflows();

    res.status(200).json({
      success: true,
      count: workflows.length,
      workflows,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get workflow by ID
const getWorkflowById = async (req, res) => {
  try {
    const workflow = await Workflow.getWorkflowById(req.params.id);

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found",
      });
    }

    res.status(200).json({
      success: true,
      workflow,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update reviewer decision
const updateReviewerDecision = async (req, res) => {
  try {
    const { review_status, reviewer_comments } = req.body;

    if (!review_status) {
      return res.status(400).json({
        success: false,
        message: "Review status is required",
      });
    }

    const updated = await Workflow.updateReviewerDecision(
      req.params.id,
      review_status,
      reviewer_comments
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Reviewer decision updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Editor-in-Chief decision
const updateEditorInChiefDecision = async (req, res) => {
  try {
    const { eic_status, eic_comments } = req.body;

    if (!eic_status) {
      return res.status(400).json({
        success: false,
        message: "Editor-in-Chief status is required",
      });
    }

    const updated = await Workflow.updateEditorInChiefDecision(
      req.params.id,
      eic_status,
      eic_comments
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Editor-in-Chief decision updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createWorkflow,
  getAllWorkflows,
  getWorkflowById,
  updateReviewerDecision,
  updateEditorInChiefDecision,
};