const mongoose = require("mongoose");

const publishingSchema = new mongoose.Schema(
  {
    // Article being processed for publishing
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },

    // Current publishing stage
    status: {
      type: String,
      enum: [
        "In Content Library",
        "In Design",
        "Proof Review",
        "Quality Check",
        "Final Approval",
        "Published",
        "Archived",
      ],
      default: "In Content Library",
    },

    // Person assigned to publishing work
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Publishing remarks
    remarks: {
      type: String,
      trim: true,
    },

    // Date when article is published
    publishedAt: {
      type: Date,
    },

    // Final publication details
    publicationDetails: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Publishing = mongoose.model("Publishing", publishingSchema);

module.exports = Publishing;