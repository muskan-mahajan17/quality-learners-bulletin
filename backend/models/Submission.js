
// Import MySQL connection pool
const { pool: db } = require("../config/db");

// Create a new article submission
const createSubmission = async (submissionData) => {
  const {
    article_id,
    submitted_by,
    submitted_by_email,
  } = submissionData;

  const sql = `
    INSERT INTO submissions
    (article_id, submitted_by, submitted_by_email, status)
    VALUES (?, ?, ?, 'Submitted')
  `;

  const [result] = await db.query(sql, [
    article_id,
    submitted_by,
    submitted_by_email,
  ]);

  return result.insertId;
};

// Get all submissions
const getAllSubmissions = async () => {
  const [rows] = await db.query(`
    SELECT s.*, a.title AS article_title
    FROM submissions s
    LEFT JOIN articles a ON s.article_id = a.id
    ORDER BY s.created_at DESC
  `);

  return rows;
};

// Get submission by ID
const getSubmissionById = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM submissions WHERE id = ?",
    [id]
  );

  return rows[0];
};

// Update submission status and reviewer comments
const updateSubmissionStatus = async (id, status, reviewer_comments) => {
  const [result] = await db.query(
    `UPDATE submissions
     SET status = ?, reviewer_comments = ?
     WHERE id = ?`,
    [status, reviewer_comments || null, id]
  );

  return result.affectedRows;
};

// Get submissions for a particular article
const getSubmissionsByArticleId = async (articleId) => {
  const [rows] = await db.query(
    "SELECT * FROM submissions WHERE article_id = ?",
    [articleId]
  );

  return rows;
};

module.exports = {
  createSubmission,
  getAllSubmissions,
  getSubmissionById,
  updateSubmissionStatus,
  getSubmissionsByArticleId,
};
