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

  return rows[0];
};

// Update reviewer decision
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

// Update Editor-in-Chief decision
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

module.exports = {
  createWorkflow,
  getAllWorkflows,
  getWorkflowById,
  updateReviewerDecision,
  updateEditorInChiefDecision,
};