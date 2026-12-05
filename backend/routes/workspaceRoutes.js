const express = require("express");
const router = express.Router();
const { verifyToken, verifyAdmin, authorizeRoles } = require("../middleware/authMiddleware");
const ctrl = require("../controllers/workspaceController");

router.use(verifyToken);

// Content Library
router.get("/content-library", authorizeRoles("Editorial Coordinator", "Section Editor", "Editor-in-Chief", "Graphics & Design Editor"), ctrl.getContentLibrary);
router.post("/content-library", authorizeRoles("Editorial Coordinator", "Section Editor", "Editor-in-Chief"), ctrl.createContentRecord);
router.put("/content-library/:id", authorizeRoles("Editorial Coordinator", "Section Editor", "Editor-in-Chief"), ctrl.updateContentRecord);
router.patch("/content-library/:id/review", authorizeRoles("Section Editor", "Editor-in-Chief"), ctrl.reviewContentRecord);

// Sunday Learning Journey
router.get("/learning-journey", authorizeRoles("Editorial Coordinator", "Section Editor", "Graphics & Design Editor"), ctrl.getSessions);
router.post("/learning-journey", authorizeRoles("Editorial Coordinator", "Section Editor"), ctrl.createSession);
router.put("/learning-journey/:id", authorizeRoles("Editorial Coordinator", "Section Editor"), ctrl.updateSession);
router.patch("/learning-journey/:id/review", authorizeRoles("Section Editor"), ctrl.reviewSession);

// Regulatory Intelligence (Global & Indian)
router.get("/regulatory/:region", authorizeRoles("Editorial Coordinator", "Section Editor", "Fact Checker", "Editor-in-Chief", "Graphics & Design Editor"), ctrl.getRegulatory);
router.post("/regulatory/:region", authorizeRoles("Editorial Coordinator", "Section Editor", "Fact Checker"), ctrl.createRegulatory);
router.put("/regulatory/:region/:id", authorizeRoles("Editorial Coordinator", "Section Editor", "Fact Checker"), ctrl.updateRegulatory);
router.post("/regulatory/:region/:id/verify", authorizeRoles("Fact Checker"), ctrl.verifyRegulatory);
router.post("/regulatory/:region/:id/approve", authorizeRoles("Section Editor", "Editor-in-Chief"), ctrl.approveRegulatory);
router.post("/regulatory/indian/:id/carry-forward", authorizeRoles("Editorial Coordinator", "Section Editor", "Fact Checker"), ctrl.carryForwardIndian);

// Directory
router.get("/directory", ctrl.getDirectory);
router.post("/directory", authorizeRoles("System Administrator", "Editorial Coordinator"), ctrl.createDirectoryMember);
router.put("/directory/:id", authorizeRoles("System Administrator", "Editorial Coordinator"), ctrl.updateDirectoryMember);

// Published Editions (All roles including Reader)
router.get("/published-editions", ctrl.getPublishedEditions);

// Notifications (All roles)
router.get("/notifications", ctrl.getNotifications);
router.patch("/notifications/:id/read", ctrl.markNotificationRead);

// Analytics
router.get("/analytics", authorizeRoles("System Administrator", "Editorial Coordinator", "Editor-in-Chief", "Final Publication Approver"), ctrl.getAnalytics);

// Admin & Settings
router.get("/admin/audit-logs", verifyAdmin, ctrl.getAdminAuditLogs);
router.get("/settings", ctrl.getSettings);
router.put("/settings", verifyAdmin, ctrl.updateSettings);
router.get("/admin/backup", verifyAdmin, ctrl.exportBackup);

module.exports = router;
