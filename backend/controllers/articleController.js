
// Import Article Model
const Article = require("../models/Article");

// CREATE ARTICLE
const createArticle = async (req, res) => {
  try {
    const { title, category, abstract, content } = req.body;

    // Title is required
    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Article title is required",
      });
    }

    const articleId = await Article.createArticle(req.body);

    res.status(201).json({
      success: true,
      message: "Article created successfully",
      articleId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL ARTICLES
const getAllArticles = async (req, res) => {
  try {
    const articles = await Article.getAllArticles();

    res.status(200).json({
      success: true,
      count: articles.length,
      articles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ARTICLE BY ID
const getArticleById = async (req, res) => {
  try {
    const article = await Article.getArticleById(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    res.status(200).json({
      success: true,
      article,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE ARTICLE
const updateArticle = async (req, res) => {
  try {
    const affectedRows = await Article.updateArticle(
      req.params.id,
      req.body
    );

    if (!affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Article not found or no changes made",
      });
    }

    res.status(200).json({
      success: true,
      message: "Article updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE ARTICLE
const deleteArticle = async (req, res) => {
  try {
    const affectedRows = await Article.deleteArticle(req.params.id);

    if (!affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Article deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Export all controller functions
module.exports = {
  createArticle,
  getAllArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
};
