export const CANONICAL_ROLES = [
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

export function normalizeRole(role) {
  if (!role) return "";
  return ROLE_ALIASES[String(role).trim()] || String(role).trim();
}

export const MODULE_ACCESS = {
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
};

export function canAccessModule(role, moduleName) {
  const canonical = normalizeRole(role);
  const allowed = MODULE_ACCESS[moduleName];
  if (!allowed) return false;
  return allowed.includes(canonical);
}

export function hasRole(role, ...allowedRoles) {
  const canonical = normalizeRole(role);
  return allowedRoles.flat().map(normalizeRole).includes(canonical);
}

export function isAdminRole(role) {
  return normalizeRole(role) === "System Administrator";
}

export function getLoggedInUser() {
  const raw = sessionStorage.getItem("user") || localStorage.getItem("user");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return {
      ...parsed,
      role: normalizeRole(parsed.role),
    };
  } catch {
    return null;
  }
}

export function clearAuthSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
}
