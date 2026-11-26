const Publishing = require("../models/Publishing");

// Create publishing record
const createPublishing = async (req, res) => {
  try {
    const { workflow_id, bulletin_title } = req.body;

    if (!workflow_id || !bulletin_title) {
      return res.status(400).json({
        success: false,
        message: "Workflow ID and bulletin title are required",
      });
    }

    const publishingId = await Publishing.createPublishing(req.body);

    res.status(201).json({
      success: true,
      message: "Publishing record created successfully",
      publishingId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all publishing records
const getAllPublishing = async (req, res) => {
  try {
    const publishing = await Publishing.getAllPublishing();

    res.status(200).json({
      success: true,
      count: publishing.length,
      publishing,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get publishing record by ID
const getPublishingById = async (req, res) => {
  try {
    const record = await Publishing.getPublishingById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Publishing record not found",
      });
    }

    res.status(200).json({
      success: true,
      publishing: record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update publishing status
const updatePublishingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Publishing status is required",
      });
    }

    const updated = await Publishing.updatePublishingStatus(
      req.params.id,
      status
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Publishing record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Publishing status updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete publishing record
const deletePublishing = async (req, res) => {
  try {
    const deleted = await Publishing.deletePublishing(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Publishing record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Publishing record deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createPublishing,
  getAllPublishing,
  getPublishingById,
  updatePublishingStatus,
  deletePublishing,
};