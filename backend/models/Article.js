
// MySQL database connection
const { pool: db } = require("../config/db");

// Allowed article fields for update
const allowedFields = [
  "title",
  "category",
  "abstract",
  "content",
  "keywords",
  "reference_list",
  "status",
];

// Create a new article
const createArticle = async (articleData) => {
  const {
    title,
    category,
    abstract,
    content,
    keywords,
    reference_list,
    status = "Draft",
  } = articleData;

  const sql = `
    INSERT INTO articles
    (title, category, abstract, content, keywords, reference_list, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await db.query(sql, [
    title,
    category,
    abstract || null,
    content || null,
    keywords || null,
    reference_list || null,
    status,
  ]);

  return result.insertId;
};

// Get all articles
const getAllArticles = async () => {
  const [rows] = await db.query(
    "SELECT * FROM articles ORDER BY created_at DESC"
  );

  return rows;
};

// Get one article by ID
const getArticleById = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM articles WHERE id = ?",
    [id]
  );

  return rows[0];
};

// Update an article
const updateArticle = async (id, articleData) => {
  const fields = Object.keys(articleData).filter((field) =>
    allowedFields.includes(field)
  );

  if (fields.length === 0) {
    throw new Error("No valid fields provided for update");
  }

  const values = fields.map((field) => articleData[field]);
  const setClause = fields.map((field) => `${field} = ?`).join(", ");

  const sql = `UPDATE articles SET ${setClause} WHERE id = ?`;

  const [result] = await db.query(sql, [...values, id]);

  return result.affectedRows;
};

// Delete an article
const deleteArticle = async (id) => {
  const [result] = await db.query(
    "DELETE FROM articles WHERE id = ?",
    [id]
  );

  return result.affectedRows;
};

module.exports = {
  createArticle,
  getAllArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
};
