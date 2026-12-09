
const { pool: db } = require("../config/db");

// Create editorial workflow
const createWorkflow = async (workflowData) => {
  const {
    submission_id,
    reviewer_name,
    reviewer_email,
  } = workflowData;

  const sql = `
    INSERT INTO editorial_workflows
    (submission_id, reviewer_name, reviewer_email)
    VALUES (?, ?, ?)
  `;

  const [result] = await db.query(sql, [
    submission_id,
    reviewer_name || null,
    reviewer_email || null,
  ]);

  return result.insertId;
};

// Get all workflows
const getAllWorkflows = async () => {
  const [rows] = await db.query(`
    SELECT ew.*, a.title AS article_title
    FROM editorial_workflows ew
    LEFT JOIN submissions s ON ew.submission_id = s.id
    LEFT JOIN articles a ON s.article_id = a.id
    ORDER BY ew.created_at DESC
  `);

  return rows;
};

// Get workflow by ID
const getWorkflowById = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM editorial_workflows WHERE id = ?",
    [id]
  );

  return rows[0] || null;
};

// Get latest workflow by Submission ID
const getBySubmissionId = async (submissionId) => {
  const [rows] = await db.query(
    `SELECT *
     FROM editorial_workflows
     WHERE submission_id = ?
     ORDER BY id DESC
     LIMIT 1`,
    [submissionId]
  );

  return rows[0] || null;
};

// Get all workflows by Submission ID
const getAllBySubmissionId = async (submissionId) => {
  const [rows] = await db.query(
    `SELECT *
     FROM editorial_workflows
     WHERE submission_id = ?
     ORDER BY id ASC`,
    [submissionId]
  );

  return rows;
};

// Find a specific reviewer's assignment
const getBySubmissionIdAndReviewerEmail = async (
  submissionId,
  reviewerEmail
) => {
  const [rows] = await db.query(
    `SELECT *
     FROM editorial_workflows
     WHERE submission_id = ?
       AND LOWER(TRIM(reviewer_email)) = LOWER(TRIM(?))
     ORDER BY id DESC
     LIMIT 1`,
    [submissionId, reviewerEmail]
  );

  return rows[0] || null;
};

// Update reviewer decision by Workflow ID
const updateReviewerDecision = async (
  id,
  review_status,
  reviewer_comments
) => {
  const [result] = await db.query(
    `UPDATE editorial_workflows
     SET review_status = ?, reviewer_comments = ?
     WHERE id = ?`,
    [review_status, reviewer_comments || null, id]
  );

  return result.affectedRows;
};

// Update reviewer decision by Workflow ID (controller method)
const updateReviewerDecisionById = async (
  id,
  review_status,
  reviewer_comments
) => {
  return updateReviewerDecision(
    id,
    review_status,
    reviewer_comments
  );
};

// Update reviewer decision by Submission ID
const updateReviewDecision = async (
  submissionId,
  review_status,
  reviewer_comments
) => {
  const [result] = await db.query(
    `UPDATE editorial_workflows
     SET review_status = ?, reviewer_comments = ?
     WHERE submission_id = ?`,
    [review_status, reviewer_comments || null, submissionId]
  );

  return result.affectedRows;
};

// Update Editor-in-Chief decision by Workflow ID
const updateEditorInChiefDecision = async (
  id,
  eic_status,
  eic_comments
) => {
  const [result] = await db.query(
    `UPDATE editorial_workflows
     SET eic_status = ?, eic_comments = ?
     WHERE id = ?`,
    [eic_status, eic_comments || null, id]
  );

  return result.affectedRows;
};

// Controller-compatible method
const updateEICDecisionById = async (
  id,
  eic_status,
  eic_comments
) => {
  return updateEditorInChiefDecision(
    id,
    eic_status,
    eic_comments
  );
};

// Update Editor-in-Chief decision by Submission ID
const updateEICDecision = async (
  submissionId,
  eic_status,
  eic_comments
) => {
  const [result] = await db.query(
    `UPDATE editorial_workflows
     SET eic_status = ?, eic_comments = ?
     WHERE submission_id = ?`,
    [eic_status, eic_comments || null, submissionId]
  );

  return result.affectedRows;
};

module.exports = {
  createWorkflow,
  getAllWorkflows,
  getWorkflowById,
  getBySubmissionId,
  getAllBySubmissionId,
  getBySubmissionIdAndReviewerEmail,
  updateReviewerDecision,
  updateReviewerDecisionById,
  updateReviewDecision,
  updateEditorInChiefDecision,
  updateEICDecisionById,
  updateEICDecision,
};
