const EditorialWorkflow = require("../models/EditorialWorkflow");
const Article = require("../models/Articles");

// Create Editorial Workflow Action
const createWorkflowAction = async (req, res) => {
  try {
    const {
      article,
      actionBy,
      assignedTo,
      stage,
      action,
      comments,
    } = req.body;

    // Check required fields
    if (!article || !stage || !action) {
      return res.status(400).json({
        success: false,
        message: "Article ID, stage and action are required",
      });
    }

    // Check whether article exists
    const existingArticle = await Article.findById(article);

    if (!existingArticle) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    // Store previous article status
const previousStatus = existingArticle.status;

// Decide the new article status
let newStatus = previousStatus;

if (action === "Submitted for Review") {
  newStatus = "Editorial Screening";
} else if (action === "Under Review" || action === "Forwarded") {

  if (stage === "Section Editor Review") {
    newStatus = "Editorial Screening";
  } else if (stage === "Technical Review") {
    newStatus = "Technical Review";
  } else if (stage === "Fact Checking") {
    newStatus = "Fact Checking";
  } else if (stage === "Editor-in-Chief Approval") {
    newStatus = "Editor-in-Chief Approval";
  }

} else if (action === "Revision Required") {
  newStatus = "Revision Required";
} else if (action === "Accepted") {
  newStatus = "Accepted";
} else if (action === "Rejected") {
  newStatus = "Rejected";
} else if (action === "Defer") {
  newStatus = "Deferred";
} else if (action === "Further Review") {
  newStatus = "Further Review";
}

    // Update article status
    existingArticle.status = newStatus;
    await existingArticle.save();

    // Save workflow history
    const workflow = await EditorialWorkflow.create({
      article,
      actionBy,
      assignedTo,
      stage,
      action,
      previousStatus,
      newStatus,
      comments,
    });

    res.status(201).json({
      success: true,
      message: "Editorial workflow action saved successfully",
      workflow,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Workflow Actions
const getAllWorkflowActions = async (req, res) => {
  try {
    const workflows = await EditorialWorkflow.find()
      .populate("article")
      .sort({ createdAt: -1 });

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

// Get Workflow History of One Article
const getWorkflowByArticle = async (req, res) => {
  try {
    const workflows = await EditorialWorkflow.find({
      article: req.params.articleId,
    })
      .populate("article")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: workflows.length,
      workflows,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Export functions
module.exports = {
  createWorkflowAction,
  getAllWorkflowActions,
  getWorkflowByArticle,
};