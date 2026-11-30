
const Submission = require("../models/Submission");
const User = require("../models/User");
const Workflow = require("../models/EditorialWorkflow");

const STAFF_ROLES = [
  "Admin",
  "System Administrator",
  "Editorial Coordinator",
  "Editor",
  "Editor-in-Chief",
];

const REVIEW_STATUSES = [
  "Approved",
  "Rejected",
  "Revision Required",
];

// Get logged-in user from database
const getLoggedInUser = async (req) => {
  if (!req.user?.id) return null;
  return User.getById(req.user.id);
};

// Common error handler
const sendError = (res, error, message) => {
  console.error(message, error);

  return res.status(500).json({
    success: false,
    message,
  });
};

// Check staff role
const isStaff = (role) => STAFF_ROLES.includes(role);

// Check whether a reviewer has submitted a final decision
const isCompletedReviewStatus = (status) => {
  const normalizedStatus = String(status || "")
    .trim()
    .toLowerCase();

  return REVIEW_STATUSES.some(
    (validStatus) =>
      validStatus.toLowerCase() === normalizedStatus
  );
};

// Check whether submission is assigned to reviewer
const isAssignedReviewer = async (submissionId, user) => {
  if (!user || user.role !== "Reviewer") return false;

  const workflow =
    await Workflow.getBySubmissionIdAndReviewerEmail(
      submissionId,
      user.email
    );

  return !!workflow;
};

// CREATE SUBMISSION
const createSubmission = async (req, res) => {
  try {
    const { article_id } = req.body;

    if (
      !article_id ||
      !Number.isInteger(Number(article_id)) ||
      Number(article_id) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid Article ID is required",
      });
    }

    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.role !== "Author") {
      return res.status(403).json({
        success: false,
        message: "Only Authors can submit articles",
      });
    }

    const submissionId = await Submission.createSubmission({
      article_id: Number(article_id),
      submitted_by: user.full_name,
      submitted_by_email: user.email,
    });

    return res.status(201).json({
      success: true,
      message: "Submission created successfully",
      data: {
        id: submissionId,
      },
    });
  } catch (error) {
    return sendError(res, error, "Failed to create submission");
  }
};

// GET ALL SUBMISSIONS
const getAllSubmissions = async (req, res) => {
  try {
    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    const submissions = await Submission.getAllSubmissions();

    // Staff can view all submissions
    if (isStaff(user.role)) {
      return res.status(200).json({
        success: true,
        data: submissions,
      });
    }

    // Author can view only their own submissions
    if (user.role === "Author") {
      const ownSubmissions = submissions.filter(
        (item) =>
          item.submitted_by_email?.toLowerCase() ===
          user.email?.toLowerCase()
      );

      return res.status(200).json({
        success: true,
        data: ownSubmissions,
      });
    }

    // Reviewer can view only assigned submissions
    if (user.role === "Reviewer") {
      const assignedSubmissions = [];

      for (const item of submissions) {
        const assigned = await isAssignedReviewer(item.id, user);

        if (assigned) {
          assignedSubmissions.push(item);
        }
      }

      return res.status(200).json({
        success: true,
        data: assignedSubmissions,
      });
    }

    return res.status(403).json({
      success: false,
      message: "You are not authorized to view submissions",
    });
  } catch (error) {
    return sendError(res, error, "Failed to fetch submissions");
  }
};

// GET SUBMISSION BY ID
const getSubmissionById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID",
      });
    }

    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    const submission = await Submission.getSubmissionById(id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    const isOwner =
      user.email?.toLowerCase() ===
      submission.submitted_by_email?.toLowerCase();

    const assignedReviewer =
      await isAssignedReviewer(id, user);

    if (!isStaff(user.role) && !isOwner && !assignedReviewer) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this submission",
      });
    }

    return res.status(200).json({
      success: true,
      data: submission,
    });
  } catch (error) {
    return sendError(res, error, "Failed to fetch submission");
  }
};

// UPDATE SUBMISSION STATUS
const updateSubmissionStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, reviewer_comments } = req.body;

    if (!Number.isInteger(id) || id <= 0 || !status) {
      return res.status(400).json({
        success: false,
        message: "Valid submission ID and status are required",
      });
    }

    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    const allowedRoles = [
      "Editorial Coordinator",
      "Editor",
    ];

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update submission status",
      });
    }

    const submission = await Submission.getSubmissionById(id);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    const affectedRows = await Submission.updateSubmissionStatus(
      id,
      status,
      reviewer_comments
    );

    if (!affectedRows) {
      return res.status(400).json({
        success: false,
        message: "Submission status was not updated",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Submission status updated successfully",
    });
  } catch (error) {
    return sendError(res, error, "Failed to update submission status");
  }
};

// GET SUBMISSIONS BY ARTICLE ID
const getSubmissionsByArticleId = async (req, res) => {
  try {
    const articleId = Number(req.params.articleId);

    if (!Number.isInteger(articleId) || articleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid article ID",
      });
    }

    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    const submissions =
      await Submission.getSubmissionsByArticleId(articleId);

    // Staff can view all matching submissions
    if (isStaff(user.role)) {
      return res.status(200).json({
        success: true,
        data: submissions,
      });
    }

    // Author can view only their own matching submissions
    if (user.role === "Author") {
      const ownSubmissions = submissions.filter(
        (item) =>
          item.submitted_by_email?.toLowerCase() ===
          user.email?.toLowerCase()
      );

      return res.status(200).json({
        success: true,
        data: ownSubmissions,
      });
    }

    // Reviewer can view only assigned matching submissions
    if (user.role === "Reviewer") {
      const assignedSubmissions = [];

      for (const item of submissions) {
        const assigned = await isAssignedReviewer(item.id, user);

        if (assigned) {
          assignedSubmissions.push(item);
        }
      }

      return res.status(200).json({
        success: true,
        data: assignedSubmissions,
      });
    }

    return res.status(403).json({
      success: false,
      message: "You are not authorized to view these submissions",
    });
  } catch (error) {
    return sendError(res, error, "Failed to fetch article submissions");
  }
};

// ASSIGN REVIEWER
const assignReviewer = async (req, res) => {
  try {
    const submissionId = Number(req.params.id);
    const { reviewer_id } = req.body;

    if (
      !Number.isInteger(submissionId) ||
      submissionId <= 0 ||
      !reviewer_id ||
      !Number.isInteger(Number(reviewer_id)) ||
      Number(reviewer_id) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid Submission ID and Reviewer ID are required",
      });
    }

    const user = await getLoggedInUser(req);

    if (
      !user ||
      !["Editor", "Editorial Coordinator"].includes(user.role)
    ) {
      return res.status(403).json({
        success: false,
        message: "Only Editor or Editorial Coordinator can assign reviewers",
      });
    }

    const submission =
      await Submission.getSubmissionById(submissionId);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    const reviewer = await User.getById(Number(reviewer_id));

    if (
      !reviewer ||
      reviewer.role !== "Reviewer" ||
      reviewer.status !== "Active"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select an active Reviewer",
      });
    }

    // Prevent duplicate assignment
    const existingWorkflow =
      await Workflow.getBySubmissionIdAndReviewerEmail(
        submissionId,
        reviewer.email
      );

    if (existingWorkflow) {
      return res.status(409).json({
        success: false,
        message: "This reviewer is already assigned to this submission",
      });
    }

    await Workflow.createWorkflow({
      submission_id: submissionId,
      reviewer_name: reviewer.full_name,
      reviewer_email: reviewer.email,
    });

    return res.status(201).json({
      success: true,
      message: "Reviewer assigned successfully",
    });
  } catch (error) {
    return sendError(res, error, "Failed to assign reviewer");
  }
};

// REVIEWER DECISION
const reviewerDecision = async (req, res) => {
  try {
    const submissionId = Number(req.params.id);
    const { review_status, reviewer_comments } = req.body;

    if (!Number.isInteger(submissionId) || submissionId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID",
      });
    }

    if (!REVIEW_STATUSES.includes(review_status)) {
      return res.status(400).json({
        success: false,
        message: "Valid reviewer decision is required",
      });
    }

    const user = await getLoggedInUser(req);

    if (!user || user.role !== "Reviewer") {
      return res.status(403).json({
        success: false,
        message: "Only Reviewer can submit a review decision",
      });
    }

    const submission =
      await Submission.getSubmissionById(submissionId);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    // Find this exact reviewer's assignment
    const workflow =
      await Workflow.getBySubmissionIdAndReviewerEmail(
        submissionId,
        user.email
      );

    if (!workflow) {
      return res.status(403).json({
        success: false,
        message: "This submission is not assigned to you",
      });
    }

    // Pending, NULL and empty values are not completed decisions
    if (isCompletedReviewStatus(workflow.review_status)) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted your review decision",
      });
    }

    const affectedRows = await Workflow.updateReviewerDecisionById(
      workflow.id,
      review_status,
      reviewer_comments || null
    );

    if (!affectedRows) {
      return res.status(400).json({
        success: false,
        message: "Reviewer decision was not saved",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Reviewer decision submitted successfully",
    });
  } catch (error) {
    return sendError(res, error, "Failed to submit reviewer decision");
  }
};

// EDITOR-IN-CHIEF DECISION
const editorInChiefDecision = async (req, res) => {
  try {
    const submissionId = Number(req.params.id);
    const { eic_status, eic_comments } = req.body;

    if (!Number.isInteger(submissionId) || submissionId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID",
      });
    }

    if (!REVIEW_STATUSES.includes(eic_status)) {
      return res.status(400).json({
        success: false,
        message: "Valid Editor-in-Chief decision is required",
      });
    }

    const user = await getLoggedInUser(req);

    if (!user || user.role !== "Editor-in-Chief") {
      return res.status(403).json({
        success: false,
        message: "Only Editor-in-Chief can make this decision",
      });
    }

    const submission =
      await Submission.getSubmissionById(submissionId);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    const workflows =
      await Workflow.getAllBySubmissionId(submissionId);

    if (!workflows.length) {
      return res.status(404).json({
        success: false,
        message: "No reviewer assignments found for this submission",
      });
    }

    // Every assigned reviewer must submit a completed decision
    const pendingReviews = workflows.filter(
      (workflow) =>
        !isCompletedReviewStatus(workflow.review_status)
    );

    if (pendingReviews.length > 0) {
      return res.status(400).json({
        success: false,
        message: "All assigned reviewers must submit their decisions before EIC review",
      });
    }

    // Save EIC decision against reviewer workflow records
    for (const workflow of workflows) {
      const affectedRows = await Workflow.updateEICDecisionById(
        workflow.id,
        eic_status,
        eic_comments || null
      );

      if (!affectedRows) {
        return res.status(400).json({
          success: false,
          message: "EIC decision could not be saved",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Editor-in-Chief decision submitted successfully",
    });
  } catch (error) {
    return sendError(res, error, "Failed to submit EIC decision");
  }
};

module.exports = {
  createSubmission,
  getAllSubmissions,
  getSubmissionById,
  updateSubmissionStatus,
  getSubmissionsByArticleId,
  assignReviewer,
  reviewerDecision,
  editorInChiefDecision,
};
