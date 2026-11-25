const Submission = require("../models/Submission");
const Article = require("../models/Articles");


// Check whether an active submission already exists
const existingSubmission = await Submission.findOne({
  article,
  status: { $ne: "Draft" },
});

if (existingSubmission) {
  return res.status(400).json({
    success: false,
    message: "This article has already been submitted",
  });
}

// Create Submission
const createSubmission = async (req, res) => {
  try {
    const { article, submittedBy, status, remarks } = req.body;

    // Check whether article ID is provided
    if (!article) {
      return res.status(400).json({
        success: false,
        message: "Article ID is required",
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

    // Create submission
    const submission = await Submission.create({
      article,
      submittedBy,
      status,
      remarks,
      submittedAt: status === "Submitted" ? new Date() : undefined,
    });

    res.status(201).json({
      success: true,
      message: "Submission created successfully",
      submission,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Submissions
const getAllSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate("article")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Export functions
module.exports = {
  createSubmission,
  getAllSubmissions,
};