const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");
const {
  createWorkflow,
  getAllWorkflows,
  getWorkflowById,
  updateReviewerDecision,
  updateEditorInChiefDecision,
} = require("../controllers/editorialWorkflowController");

// Apne existing auth middleware ka path yahan check kar lein:
// const { protect } = require("../middleware/authMiddleware");
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authorization token required",
    });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Workflow routes
router.post("/", protect, createWorkflow);
router.get("/", protect, getAllWorkflows);
router.get("/:id", protect, getWorkflowById);

// Reviewer & Editor-in-Chief E-Signed decisions
router.put("/:id/reviewer-decision", protect, updateReviewerDecision);
router.put("/:id/eic-decision", protect, updateEditorInChiefDecision);

// E-Signature audit log lookup by submission
router.get("/audit/submission/:submissionId", protect, async (req, res) => {
  try {
    const submissionId = Number(req.params.submissionId);
    if (!Number.isInteger(submissionId) || submissionId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID",
      });
    }

    const [logs] = await pool.execute(
      `SELECT
        e.id,
        e.user_id,
        u.full_name AS signed_by_name,
        u.username AS signed_by_username,
        e.role_name,
        e.entity_type,
        e.entity_id,
        e.action_code,
        e.from_status,
        e.to_status,
        e.signature_meaning,
        e.signature_hash,
        e.signed_at
       FROM esign_audit_logs e
       LEFT JOIN users u ON u.id = e.user_id
       WHERE e.entity_type = 'SUBMISSION' AND e.entity_id = ?
       ORDER BY e.id ASC`,
      [submissionId]
    );

    return res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    console.error("Fetch audit logs error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch e-signature audit logs",
    });
  }
});

module.exports = router;