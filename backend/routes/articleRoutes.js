const express = require("express");
const router = express.Router();

const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const ctrl = require("../controllers/articleController");

router.use(verifyToken);

router.get("/", ctrl.getAllArticles);
router.get("/attachments/:attId", ctrl.downloadAttachment);
router.get("/:id", ctrl.getArticleById);

router.post("/", authorizeRoles("Contributor / Author"), ctrl.createArticle);
router.put("/:id", authorizeRoles("Contributor / Author"), ctrl.updateArticle);
router.delete("/:id", authorizeRoles("Contributor / Author"), ctrl.deleteArticle);

router.post(
  "/:id/checklist",
  authorizeRoles("Editorial Coordinator", "Section Editor", "Technical Reviewer", "Fact Checker"),
  ctrl.updateChecklist
);
router.post(
  "/:id/comments",
  authorizeRoles("Editorial Coordinator", "Section Editor", "Technical Reviewer", "Fact Checker", "Editor-in-Chief"),
  ctrl.addEditorialComment
);
router.patch(
  "/:id/comments/:commentId/resolve",
  authorizeRoles("Editorial Coordinator", "Section Editor", "Technical Reviewer", "Fact Checker", "Editor-in-Chief"),
  ctrl.resolveEditorialComment
);
router.post(
  "/:id/assign",
  authorizeRoles("Editorial Coordinator", "Section Editor", "Technical Reviewer", "Fact Checker", "Editor-in-Chief"),
  ctrl.assignReviewer
);
router.post(
  "/:id/transition",
  authorizeRoles("Editorial Coordinator", "Section Editor", "Technical Reviewer", "Fact Checker", "Editor-in-Chief"),
  ctrl.transitionArticle
);
router.post(
  "/:id/assign-bulletin",
  authorizeRoles("Editorial Coordinator", "Section Editor", "Editor-in-Chief", "Graphics & Design Editor"),
  ctrl.assignArticleToBulletin
);

module.exports = router;
