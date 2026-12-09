const express = require("express");
const router = express.Router();
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");
const ctrl = require("../controllers/callController");

router.use(verifyToken);

router.get("/", authorizeRoles("Editorial Coordinator", "Contributor / Author"), ctrl.getAllCalls);
router.post("/", authorizeRoles("Editorial Coordinator"), ctrl.createCall);
router.put("/:id", authorizeRoles("Editorial Coordinator"), ctrl.updateCall);
router.post("/:id/action", authorizeRoles("Editorial Coordinator", "Contributor / Author"), ctrl.callAction);

module.exports = router;
