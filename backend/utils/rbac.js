const { pool } = require("../config/db");

const CANONICAL_ROLES = [
  "System Administrator",
  "Editorial Coordinator",
  "Contributor / Author",
  "Section Editor",
  "Technical Reviewer",
  "Fact Checker",
  "Editor-in-Chief",
  "Graphics & Design Editor",
  "Final Publication Approver",
  "Reader",
];

const CANONICAL_DEPARTMENTS = [
  "Research and Development — Small Molecules",
  "Research and Development — Large Molecules and Biotechnology",
  "Manufacturing",
  "Quality Assurance",
  "Quality Control",
  "Microbiology",
  "Regulatory Affairs — Indian Drug Laws and Regulations",
  "Regulatory Affairs — International",
  "AI and Digital",
  "Engineering",
  "Leadership",
];

function normalizeDepartments(departmentsInput) {
  const rawList = Array.isArray(departmentsInput)
    ? departmentsInput
    : typeof departmentsInput === "string"
      ? departmentsInput.split(",")
      : departmentsInput
        ? [departmentsInput]
        : [];
  const seen = new Set();
  const result = [];
  for (const item of rawList) {
    const clean = String(item || "").trim();
    if (!clean || clean.toLowerCase() === "general") continue;
    if (!seen.has(clean)) {
      seen.add(clean);
      result.push(clean);
    }
  }
  return result;
}

const ROLE_ALIASES = {
  Admin: "System Administrator",
  "System Administrator": "System Administrator",
  "Editorial Coordinator": "Editorial Coordinator",
  Author: "Contributor / Author",
  "Contributor / Author": "Contributor / Author",
  Editor: "Section Editor",
  "Section Editor": "Section Editor",
  Reviewer: "Technical Reviewer",
  "Technical Reviewer": "Technical Reviewer",
  "Fact Checker": "Fact Checker",
  "Editor-in-Chief": "Editor-in-Chief",
  "Graphics & Design Editor": "Graphics & Design Editor",
  "Final Publication Approver": "Final Publication Approver",
  Reader: "Reader",
};

function normalizeRole(role) {
  if (!role) return "";
  return ROLE_ALIASES[String(role).trim()] || String(role).trim();
}

function normalizeRoles(rolesInput) {
  const rawList = Array.isArray(rolesInput)
    ? rolesInput
    : typeof rolesInput === "string"
      ? rolesInput.split(",")
      : rolesInput
        ? [rolesInput]
        : [];
  const seen = new Set();
  const result = [];
  for (const item of rawList) {
    const canonical = normalizeRole(item);
    if (canonical && !seen.has(canonical)) {
      seen.add(canonical);
      result.push(canonical);
    }
  }
  return result;
}

function hasAnyRole(userOrRoles, ...allowedRoles) {
  const userRoles =
    userOrRoles && typeof userOrRoles === "object" && !Array.isArray(userOrRoles)
      ? normalizeRoles(userOrRoles.roles?.length ? userOrRoles.roles : userOrRoles.canonicalRole || userOrRoles.role)
      : normalizeRoles(userOrRoles);
  const allowed = normalizeRoles(allowedRoles.flat());
  return userRoles.some((r) => allowed.includes(r));
}

// Modules each role is authorized to open (matching SRD §4, §6, and Role-wise Responsibilities)
const MODULE_ACCESS = {
  "Executive Dashboard": CANONICAL_ROLES,
  "Bulletin Management": ["Editorial Coordinator"],
  "Call for Articles": ["Editorial Coordinator", "Contributor / Author"],
  "Article Submissions": ["Contributor / Author"],
  "My Articles": ["Contributor / Author"],
  "Editorial Review Desk": [
    "Editorial Coordinator",
    "Section Editor",
    "Technical Reviewer",
    "Fact Checker",
  ],
  "Editor-in-Chief Approval": ["Editor-in-Chief"],
  "Content Library": [
    "Editorial Coordinator",
    "Section Editor",
    "Editor-in-Chief",
    "Graphics & Design Editor",
  ],
  "Sunday Learning Journey": ["Editorial Coordinator", "Section Editor"],
  "Global Regulatory Intelligence": [
    "Editorial Coordinator",
    "Section Editor",
    "Fact Checker",
    "Editor-in-Chief",
  ],
  "Indian Regulatory Intelligence": [
    "Editorial Coordinator",
    "Section Editor",
    "Fact Checker",
    "Editor-in-Chief",
  ],
  "Bulletin Studio": ["Editorial Coordinator", "Graphics & Design Editor"],
  "Proofreading & Quality Check": [
    "Editorial Coordinator",
    "Graphics & Design Editor",
    "Final Publication Approver",
  ],
  "Final Bulletin Approval": [
    "Editorial Coordinator",
    "Graphics & Design Editor",
    "Final Publication Approver",
  ],
  "Published Editions": CANONICAL_ROLES,
  "Contributor & Editorial Directory": [
    "System Administrator",
    "Editorial Coordinator",
  ],
  "Analytics & Reports": [
    "System Administrator",
    "Editorial Coordinator",
    "Editor-in-Chief",
    "Final Publication Approver",
  ],
  Notifications: CANONICAL_ROLES,
  "Settings & Data Management": CANONICAL_ROLES,
  "Admin Panel": ["System Administrator"],
};

function getAllowedModules(roleOrRoles) {
  const userRoles = normalizeRoles(roleOrRoles);
  return Object.entries(MODULE_ACCESS)
    .filter(([, allowedRoles]) => userRoles.some((r) => allowedRoles.includes(r)))
    .map(([mod]) => mod);
}

async function recordAuditLog(
  { user, actionType, entityType = null, entityId = null, details = null },
  executor = pool
) {
  try {
    const roleLabel = (
      Array.isArray(user?.roles) && user.roles.length > 0
        ? user.roles.join(", ")
        : user?.canonicalRole || user?.role || ""
    ).slice(0, 98) || null;
    await executor.execute(
      `INSERT INTO audit_logs (user_id, username, role_name, action_type, entity_type, entity_id, details)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        user?.id || null,
        user?.username || null,
        roleLabel,
        actionType,
        entityType,
        entityId,
        details,
      ]
    );
  } catch (err) {
    console.error("Audit log insert failed:", err.message);
  }
}

async function createNotification(
  { userId = null, targetRole = null, submissionId = null, title, message, type = "Info", targetType = null, targetId = null },
  executor = pool
) {
  try {
    let resolvedUserId = userId;
    if (!resolvedUserId && targetRole) {
      const canonicalTarget = normalizeRole(targetRole);
      const possibleRoles = Object.entries(ROLE_ALIASES)
        .filter(([, canonical]) => canonical === canonicalTarget)
        .map(([raw]) => raw);
      if (!possibleRoles.includes(canonicalTarget)) possibleRoles.push(canonicalTarget);
      const placeholders = possibleRoles.map(() => "?").join(",");
      const [users] = await executor.execute(
        `SELECT DISTINCT u.id
         FROM users u
         LEFT JOIN user_roles ur ON ur.user_id = u.id
         WHERE u.status = 'Active'
           AND (u.role IN (${placeholders}) OR ur.role_name IN (${placeholders}))`,
        [...possibleRoles, ...possibleRoles]
      );
      for (const u of users) {
        await executor.execute(
          `INSERT INTO notifications (user_id, submission_id, title, message, notification_type, target_type, target_id, target_role)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [u.id, submissionId, title, message, type, targetType, targetId, canonicalTarget]
        );
      }
      return;
    }

    if (resolvedUserId) {
      await executor.execute(
        `INSERT INTO notifications (user_id, submission_id, title, message, notification_type, target_type, target_id, target_role)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [resolvedUserId, submissionId, title, message, type, targetType, targetId, targetRole ? normalizeRole(targetRole) : null]
      );
    }
  } catch (err) {
    console.error("Notification insert failed:", err.message);
  }
}

module.exports = {
  CANONICAL_ROLES,
  CANONICAL_DEPARTMENTS,
  ROLE_ALIASES,
  MODULE_ACCESS,
  normalizeRole,
  normalizeRoles,
  normalizeDepartments,
  hasAnyRole,
  getAllowedModules,
  recordAuditLog,
  createNotification,
};
