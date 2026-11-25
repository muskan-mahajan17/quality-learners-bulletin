const Publishing = require("../models/Publishing");
const Article = require("../models/Articles");

// Create Publishing Record
const createPublishing = async (req, res) => {
  try {
    const {
      article,
      assignedTo,
      status,
      remarks,
      publicationDetails,
    } = req.body;

    // Check required Article ID
    if (!article) {
      return res.status(400).json({
        success: false,
        message: "Article ID is required",
      });
    }

    // Check whether Article exists
    const existingArticle = await Article.findById(article);

    if (!existingArticle) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    // Create publishing record
    const publishing = await Publishing.create({
      article,
      assignedTo,
      status,
      remarks,
      publicationDetails,
      publishedAt: status === "Published" ? new Date() : undefined,
    });

    res.status(201).json({
      success: true,
      message: "Publishing record created successfully",
      publishing,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Publishing Records
const getAllPublishing = async (req, res) => {
  try {
    const publishingRecords = await Publishing.find()
      .populate("article")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: publishingRecords.length,
      publishingRecords,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Publishing Status
const updatePublishing = async (req, res) => {
  try {
    const publishing = await Publishing.findById(req.params.id);

    if (!publishing) {
      return res.status(404).json({
        success: false,
        message: "Publishing record not found",
      });
    }

    const { status, assignedTo, remarks, publicationDetails } = req.body;

    if (status) {
      publishing.status = status;
    }

    if (assignedTo !== undefined) publishing.assignedTo = assignedTo;
    if (remarks !== undefined) publishing.remarks = remarks;

    if (publicationDetails !== undefined) {
      publishing.publicationDetails = publicationDetails;
    }

    if (status === "Published" && !publishing.publishedAt) {
      publishing.publishedAt = new Date();
    }

    await publishing.save();

    res.status(200).json({
      success: true,
      message: "Publishing record updated successfully",
      publishing,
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
  createPublishing,
  getAllPublishing,
  updatePublishing,
};