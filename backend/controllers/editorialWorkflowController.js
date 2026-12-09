const bcrypt = require("bcrypt");
const { pool } = require("../config/db");
const Workflow = require("../models/EditorialWorkflow");
const User = require("../models/User");
const Submission = require("../models/Submission");
const { recordESignatureAudit } = require("../services/esignAuditService");

const REVIEW_STATUSES = [
  "Approved",
  "Rejected",
  "Revision Required",
];

const STAFF_ROLES = [
  "Admin",
  "System Administrator",
  "Editorial Coordinator",
  "Editor",
  "Editor-in-Chief",
];

const getLoggedInUser = async (req) => {
  if (!req.user?.id) return null;

  const user = await User.getById(req.user.id);

  if (!user || user.status !== "Active") return null;

  return user;
};

const isCompletedReview = (status) => {
  return REVIEW_STATUSES.includes(
    String(status || "").trim()
  );
};

const verifySignerPassword = async (userId, esignPassword) => {
  const [rows] = await pool.execute(
    "SELECT id, password, status FROM users WHERE id = ?",
    [userId]
  );

  if (rows.length === 0 || rows[0].status !== "Active") {
    return {
      ok: false,
      status: 401,
      message: "Signer account not found or inactive",
    };
  }

  const valid = await bcrypt.compare(
    String(esignPassword || ""),
    rows[0].password
  );

  if (!valid) {
    return {
      ok: false,
      status: 401,
      message: "E-signature failed: invalid password",
    };
  }

  return { ok: true };
};

// CREATE WORKFLOW
const createWorkflow = async (req, res) => {
  try {
    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Active logged-in user not found",
      });
    }

    if (
      !["Admin", "System Administrator", "Editorial Coordinator"].includes(
        user.role
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to create workflows",
      });
    }

    const { submission_id, reviewer_id } = req.body;

    if (
      !Number.isInteger(Number(submission_id)) ||
      Number(submission_id) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid Submission ID is required",
      });
    }

    if (
      !Number.isInteger(Number(reviewer_id)) ||
      Number(reviewer_id) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid Reviewer ID is required",
      });
    }

    const submission = await Submission.getSubmissionById(
      Number(submission_id)
    );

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

    const existingWorkflow =
      await Workflow.getBySubmissionIdAndReviewerEmail(
        Number(submission_id),
        reviewer.email
      );

    if (existingWorkflow) {
      return res.status(409).json({
        success: false,
        message: "This reviewer is already assigned to this submission",
      });
    }

    const workflowId = await Workflow.createWorkflow({
      submission_id: Number(submission_id),
      reviewer_name: reviewer.full_name,
      reviewer_email: reviewer.email,
    });

    return res.status(201).json({
      success: true,
      message: "Editorial workflow created successfully",
      workflowId,
    });
  } catch (error) {
    console.error("Create workflow error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create workflow",
    });
  }
};

// GET ALL WORKFLOWS
const getAllWorkflows = async (req, res) => {
  try {
    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Active logged-in user not found",
      });
    }

    const workflows = await Workflow.getAllWorkflows();

    if (STAFF_ROLES.includes(user.role)) {
      return res.status(200).json({
        success: true,
        count: workflows.length,
        workflows,
      });
    }

    if (user.role === "Reviewer") {
      const assignedWorkflows = workflows.filter(
        (workflow) =>
          workflow.reviewer_email?.trim().toLowerCase() ===
          user.email?.trim().toLowerCase()
      );

      return res.status(200).json({
        success: true,
        count: assignedWorkflows.length,
        workflows: assignedWorkflows,
      });
    }

    return res.status(403).json({
      success: false,
      message: "You are not authorized to view workflows",
    });
  } catch (error) {
    console.error("Get workflows error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch workflows",
    });
  }
};

// GET WORKFLOW BY ID
const getWorkflowById = async (req, res) => {
  try {
    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Active logged-in user not found",
      });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow ID",
      });
    }

    const workflow = await Workflow.getWorkflowById(id);

    if (!workflow) {
      return res.status(404).json({
        success: false,
        message: "Workflow not found",
      });
    }

    const isAssignedReviewer =
      user.role === "Reviewer" &&
      workflow.reviewer_email?.trim().toLowerCase() ===
        user.email?.trim().toLowerCase();

    if (!STAFF_ROLES.includes(user.role) && !isAssignedReviewer) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this workflow",
      });
    }

    return res.status(200).json({
      success: true,
      workflow,
    });
  } catch (error) {
    console.error("Get workflow error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch workflow",
    });
  }
};

// REVIEWER DECISION (WITH E-SIGN + AUDIT LOG IN TRANSACTION)
const updateReviewerDecision = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Active logged-in user not found",
      });
    }

    if (user.role !== "Reviewer") {
      return res.status(403).json({
        success: false,
        message: "Only Reviewer can submit reviewer decisions",
      });
    }

    const id = Number(req.params.id);
    const {
      review_status,
      reviewer_comments,
      esign_password,
      signature_meaning,
    } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow ID",
      });
    }

    if (!REVIEW_STATUSES.includes(review_status)) {
      return res.status(400).json({
        success: false,
        message: "Valid reviewer decision is required",
      });
    }

    if (
      !esign_password ||
      !signature_meaning ||
      !String(signature_meaning).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "E-signature password and signature meaning are required",
      });
    }

    const signCheck = await verifySignerPassword(user.id, esign_password);
    if (!signCheck.ok) {
      return res.status(signCheck.status).json({
        success: false,
        message: signCheck.message,
      });
    }

    await conn.beginTransaction();

    const [rows] = await conn.execute(
      "SELECT * FROM editorial_workflows WHERE id = ? FOR UPDATE",
      [id]
    );
    const workflow = rows[0];

    if (!workflow) {
      await conn.rollback();
      return res.status(404).json({
        success: false,
        message: "Workflow not found",
      });
    }

    if (
      workflow.reviewer_email?.trim().toLowerCase() !==
      user.email?.trim().toLowerCase()
    ) {
      await conn.rollback();
      return res.status(403).json({
        success: false,
        message: "This review is not assigned to you",
      });
    }

    if (isCompletedReview(workflow.review_status)) {
      await conn.rollback();
      return res.status(409).json({
        success: false,
        message: "You have already submitted your review decision",
      });
    }

    const prevStatus = workflow.review_status || "Pending";

    const [updateRes] = await conn.execute(
      `UPDATE editorial_workflows
       SET review_status = ?, reviewer_comments = ?
       WHERE id = ?`,
      [review_status, reviewer_comments || null, id]
    );

    if (!updateRes.affectedRows) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: "Reviewer decision was not saved",
      });
    }

    const signedAt = new Date();
    const audit = await recordESignatureAudit(
      {
        userId: user.id,
        roleName: user.role,
        entityType: "SUBMISSION",
        entityId: workflow.submission_id,
        actionCode: "REVIEWER_DECISION",
        fromStatus: prevStatus,
        toStatus: review_status,
        signatureMeaning: String(signature_meaning).trim(),
        signedAt,
      },
      conn
    );

    await conn.commit();

    return res.status(200).json({
      success: true,
      message: "Reviewer decision e-signed and submitted successfully",
      signed_by: user.full_name,
      role: user.role,
      decision: review_status,
      signed_at: signedAt.toISOString(),
      signature_hash: audit.signatureHash,
      audit_id: audit.auditId,
    });
  } catch (error) {
    await conn.rollback();
    console.error("Reviewer decision error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit reviewer decision",
    });
  } finally {
    conn.release();
  }
};

// EDITOR-IN-CHIEF DECISION (WITH E-SIGN + AUDIT LOG IN TRANSACTION)
const updateEditorInChiefDecision = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const user = await getLoggedInUser(req);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Active logged-in user not found",
      });
    }

    if (user.role !== "Editor-in-Chief") {
      return res.status(403).json({
        success: false,
        message: "Only Editor-in-Chief can submit this decision",
      });
    }

    const id = Number(req.params.id);
    const {
      eic_status,
      eic_comments,
      esign_password,
      signature_meaning,
    } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow ID",
      });
    }

    if (!REVIEW_STATUSES.includes(eic_status)) {
      return res.status(400).json({
        success: false,
        message: "Valid EIC decision is required",
      });
    }

    if (
      !esign_password ||
      !signature_meaning ||
      !String(signature_meaning).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "E-signature password and signature meaning are required",
      });
    }

    const signCheck = await verifySignerPassword(user.id, esign_password);
    if (!signCheck.ok) {
      return res.status(signCheck.status).json({
        success: false,
        message: signCheck.message,
      });
    }

    await conn.beginTransaction();

    const [rows] = await conn.execute(
      "SELECT * FROM editorial_workflows WHERE id = ? FOR UPDATE",
      [id]
    );
    const workflow = rows[0];

    if (!workflow) {
      await conn.rollback();
      return res.status(404).json({
        success: false,
        message: "Workflow not found",
      });
    }

    const [allWfRows] = await conn.execute(
      "SELECT * FROM editorial_workflows WHERE submission_id = ?",
      [workflow.submission_id]
    );

    if (!allWfRows.length) {
      await conn.rollback();
      return res.status(404).json({
        success: false,
        message: "No reviewer assignments found",
      });
    }

    const pendingReviews = allWfRows.filter(
      (item) => !isCompletedReview(item.review_status)
    );

    if (pendingReviews.length > 0) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: "All reviewers must submit their decisions first",
      });
    }

    const prevStatus = workflow.eic_status || "Pending";

    const [updateRes] = await conn.execute(
      `UPDATE editorial_workflows
       SET eic_status = ?, eic_comments = ?
       WHERE id = ?`,
      [eic_status, eic_comments || null, id]
    );

    if (!updateRes.affectedRows) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: "EIC decision was not saved",
      });
    }

    const signedAt = new Date();
    const audit = await recordESignatureAudit(
      {
        userId: user.id,
        roleName: user.role,
        entityType: "SUBMISSION",
        entityId: workflow.submission_id,
        actionCode: "EIC_DECISION",
        fromStatus: prevStatus,
        toStatus: eic_status,
        signatureMeaning: String(signature_meaning).trim(),
        signedAt,
      },
      conn
    );

    await conn.commit();

    return res.status(200).json({
      success: true,
      message: "Editor-in-Chief decision e-signed and submitted successfully",
      signed_by: user.full_name,
      role: user.role,
      decision: eic_status,
      signed_at: signedAt.toISOString(),
      signature_hash: audit.signatureHash,
      audit_id: audit.auditId,
    });
  } catch (error) {
    await conn.rollback();
    console.error("EIC decision error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit EIC decision",
    });
  } finally {
    conn.release();
  }
};

module.exports = {
  createWorkflow,
  getAllWorkflows,
  getWorkflowById,
  updateReviewerDecision,
  updateEditorInChiefDecision,
};