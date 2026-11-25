
const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema(
  {
    // Bulletin details
    bulletin: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
    },

    // Article details
    title: {
      type: String,
      required: true,
      trim: true,
    },

    subtitle: {
      type: String,
      trim: true,
    },

    authorName: {
      type: String,
      required: true,
    },

    coAuthors: [{
      type: String,
    }],

    designation: String,
    organization: String,
    email: String,
    linkedIn: String,

    keywords: [{
      type: String,
    }],

    abstract: {
      type: String,
      required: true,
    },

    body: {
      type: String,
      required: true,
    },

    references: [{
      type: String,
    }],

    supportingNotes: String,
    conflictOfInterest: String,
    declarations: String,

    // Article workflow status
    status: {
      type: String,
      enum: [
        "Draft",
        "Submitted",
        "Editorial Screening",
        "Revision Required",
        "Technical Review",
        "Fact Checking",
        "Editor-in-Chief Approval",
        "Accepted",
        "Rejected",
        "Deferred",
        "Further Review",
        "In Content Library",
        "In Design",
        "Proof Review",
        "Quality Check",
        "Final Approval",
        "Published",
        "Archived",
      ],
      default: "Draft",
    },
  },
  {
    timestamps: true,
  }
);

const Article = mongoose.model("Article", articleSchema);

module.exports = Article;
