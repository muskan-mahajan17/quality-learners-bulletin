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

export const CANONICAL_DEPARTMENTS = [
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

export function normalizeDepartments(departmentsInput) {
  const rawList = Array.isArray(departmentsInput)
    ? departmentsInput
    : typeof departmentsInput === "string"
      ? departmentsInput.split(",")
      : departmentsInput
        ? [departmentsInput]
        : [];
  const seen = new Set();
  const out = [];
  for (const item of rawList) {
    const clean = String(item || "").trim();
    if (!clean || clean.toLowerCase() === "general") continue;
    if (!seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

export function getUserDepartments(userOrDepts) {
  if (!userOrDepts) return [];
  if (typeof userOrDepts === "object" && !Array.isArray(userOrDepts)) {
    return normalizeDepartments(
      userOrDepts.departments?.length ? userOrDepts.departments : userOrDepts.department
    );
  }
  return normalizeDepartments(userOrDepts);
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

export function normalizeRole(role) {
  if (!role) return "";
  return ROLE_ALIASES[String(role).trim()] || String(role).trim();
}

export function normalizeRoles(rolesInput) {
  const rawList = Array.isArray(rolesInput)
    ? rolesInput
    : typeof rolesInput === "string"
      ? rolesInput.split(",")
      : rolesInput
        ? [rolesInput]
        : [];
  const seen = new Set();
  const out = [];
  for (const item of rawList) {
    const canonical = normalizeRole(item);
    if (canonical && !seen.has(canonical)) {
      seen.add(canonical);
      out.push(canonical);
    }
  }
  return out;
}

export function getUserRoles(userOrRoles) {
  if (!userOrRoles) return [];
  if (typeof userOrRoles === "object" && !Array.isArray(userOrRoles)) {
    return normalizeRoles(userOrRoles.roles?.length ? userOrRoles.roles : userOrRoles.role);
  }
  return normalizeRoles(userOrRoles);
}

export function formatRoleList(userOrRoles) {
  return getUserRoles(userOrRoles).join(" · ");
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
};

export function canAccessModule(userOrRoles, moduleName) {
  const userRoles = getUserRoles(userOrRoles);
  const allowed = MODULE_ACCESS[moduleName];
  if (!allowed) return false;
  return userRoles.some((r) => allowed.includes(r));
}

export function hasRole(userOrRoles, ...allowedRoles) {
  const userRoles = getUserRoles(userOrRoles);
  const allowed = normalizeRoles(allowedRoles.flat());
  return userRoles.some((r) => allowed.includes(r));
}

export function isAdminRole(userOrRoles) {
  return hasRole(userOrRoles, "System Administrator");
}

export function getLoggedInUser() {
  const raw = sessionStorage.getItem("user") || localStorage.getItem("user");
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    const roles = normalizeRoles(parsed.roles?.length ? parsed.roles : parsed.role);
    return {
      ...parsed,
      role: roles[0] || normalizeRole(parsed.role),
      roles,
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
