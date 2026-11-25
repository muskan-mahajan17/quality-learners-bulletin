
const express = require("express");

const router = express.Router();

const {
  createArticle,
  getAllArticles,
  getArticleById,
  updateArticle,
} = require("../controllers/articleController");

// Create new article
router.post("/", createArticle);

// Get all articles
router.get("/", getAllArticles);

// Get single article
router.get("/:id", getArticleById);

// Update article
router.put("/:id", updateArticle);

module.exports = router;
