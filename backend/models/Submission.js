const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
  {
    // Link to the article being submitted
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Article",
      required: true,
    },

    // Person who submitted the article
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Submission status
    status: {
      type: String,
      enum: [
        "Draft",
        "Submitted",
        "Under Editorial Review",
        "Revision Required",
        "Accepted",
        "Rejected",
      ],
      default: "Draft",
    },

    submittedAt: {
      type: Date,
    },

    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Submission = mongoose.model("Submission", submissionSchema);

module.exports = Submission;