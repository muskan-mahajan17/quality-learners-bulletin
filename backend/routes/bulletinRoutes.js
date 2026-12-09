const express = require("express");
const router = express.Router();
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const ctrl = require("../controllers/bulletinController");

router.use(verifyToken);

router.get("/", ctrl.getAllBulletins);
router.get("/:id", ctrl.getBulletinById);
router.post("/", authorizeRoles("Editorial Coordinator"), ctrl.createBulletin);
router.put("/:id", authorizeRoles("Editorial Coordinator"), ctrl.updateBulletin);
router.post("/:id/duplicate", authorizeRoles("Editorial Coordinator"), ctrl.duplicateBulletin);
router.patch("/:id/status", authorizeRoles("Editorial Coordinator"), ctrl.updateBulletinStatus);

router.put("/:id/layout", authorizeRoles("Editorial Coordinator", "Graphics & Design Editor"), ctrl.saveBulletinLayout);
router.post("/:id/design-confirm", authorizeRoles("Editorial Coordinator", "Graphics & Design Editor"), ctrl.confirmDesignReview);
router.post("/:id/submit-proof", authorizeRoles("Editorial Coordinator", "Graphics & Design Editor"), ctrl.submitProofForReview);

router.get("/:id/quality-checks", ctrl.getQualityChecks);
router.post("/:id/quality-checks/ack", authorizeRoles("Editorial Coordinator", "Graphics & Design Editor", "Final Publication Approver"), ctrl.acknowledgeWarning);

router.post("/:id/proof-comments", authorizeRoles("Final Publication Approver"), ctrl.addProofComment);
router.patch("/:id/proof-comments/:commentId/resolve", authorizeRoles("Editorial Coordinator", "Graphics & Design Editor", "Final Publication Approver"), ctrl.resolveProofComment);

router.post("/:id/final-decision", authorizeRoles("Final Publication Approver"), ctrl.finalBulletinDecision);

module.exports = router;
