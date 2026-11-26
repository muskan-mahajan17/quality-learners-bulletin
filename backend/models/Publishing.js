const { pool: db } = require("../config/db");

// Create publishing record
const createPublishing = async (publishingData) => {
  const {
    workflow_id,
    bulletin_title,
    edition_name,
    published_by,
  } = publishingData;

  const sql = `
    INSERT INTO publishing
    (workflow_id, bulletin_title, edition_name, published_by)
    VALUES (?, ?, ?, ?)
  `;

  const [result] = await db.query(sql, [
    workflow_id,
    bulletin_title,
    edition_name || null,
    published_by || null,
  ]);

  return result.insertId;
};

// Get all published editions
const getAllPublishing = async () => {
  const [rows] = await db.query(`
    SELECT p.*, ew.submission_id
    FROM publishing p
    LEFT JOIN editorial_workflows ew ON p.workflow_id = ew.id
    ORDER BY p.created_at DESC
  `);

  return rows;
};

// Get publishing record by ID
const getPublishingById = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM publishing WHERE id = ?",
    [id]
  );

  return rows[0];
};

// Update publishing status
const updatePublishingStatus = async (id, status) => {
  const [result] = await db.query(
    "UPDATE publishing SET status = ? WHERE id = ?",
    [status, id]
  );

  return result.affectedRows;
};

// Delete publishing record
const deletePublishing = async (id) => {
  const [result] = await db.query(
    "DELETE FROM publishing WHERE id = ?",
    [id]
  );

  return result.affectedRows;
};

module.exports = {
  createPublishing,
  getAllPublishing,
  getPublishingById,
  updatePublishingStatus,
  deletePublishing,
};