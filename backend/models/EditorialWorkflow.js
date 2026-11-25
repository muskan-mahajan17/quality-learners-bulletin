const mongoose = require("mongoose");

const editorialWorkflowSchema = new mongoose.Schema(
  {
    // Article being reviewed
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },

    // Person performing the action
    actionBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Person assigned to the next review
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Workflow stage
    stage: {
      type: String,
     enum: [
        "Section Editor Review",
        "Technical Review",
        "Fact Checking",
        "Editor-in-Chief Approval",
       ],
      required: true,
    },

    // Action taken by reviewer
    action: {
      type: String,
      enum: [
  "Submitted for Review",
  "Under Review",
  "Revision Required",
  "Accepted",
  "Rejected",
  "Defer",
  "Further Review",
  "Forwarded",
],
      required: true,
    },

    previousStatus: {
      type: String,
    },

    newStatus: {
      type: String,
    },

    comments: {
      type: String,
      trim: true,
    },

    actionDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const EditorialWorkflow = mongoose.model(
  "EditorialWorkflow",
  editorialWorkflowSchema
);

module.exports = EditorialWorkflow;