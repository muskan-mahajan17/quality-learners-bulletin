const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const getToken = () => {
  return sessionStorage.getItem("token") || localStorage.getItem("token");
};

const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (response.status === 401 && !endpoint.startsWith("/auth/login")) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
    throw new Error("Session expired. Please log in again.");
  }

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Auth APIs
export const loginApi = (credentials) =>
  apiRequest("/auth/login", { method: "POST", body: JSON.stringify(credentials) });
export const logoutApi = () =>
  apiRequest("/auth/logout", { method: "POST" });
export const getMeApi = () => apiRequest("/auth/me");
export const changePasswordApi = (payload) =>
  apiRequest("/auth/change-password", { method: "POST", body: JSON.stringify(payload) });
export const forgotPasswordApi = (username) =>
  apiRequest("/auth/forgot-password", { method: "POST", body: JSON.stringify({ username }) });

// Dashboard
export const getDashboardStats = () => apiRequest("/dashboard/stats");

// Admin / Users / Roles
export const getAllUsers = () => apiRequest("/users");
export const getStaffUsers = () => apiRequest("/users/staff-list");
export const createUser = (userData) =>
  apiRequest("/users", { method: "POST", body: JSON.stringify(userData) });
export const updateUser = (id, userData) =>
  apiRequest(`/users/${id}`, { method: "PUT", body: JSON.stringify(userData) });
export const updateUserStatus = (id, status) =>
  apiRequest(`/users/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
export const resetUserPassword = (id, passwordData) =>
  apiRequest(`/users/${id}/reset-password`, { method: "PATCH", body: JSON.stringify(passwordData) });

export const getDepartments = () => apiRequest("/users/departments");
export const createDepartment = (data) =>
  apiRequest("/users/departments", { method: "POST", body: JSON.stringify(data) });

export const getAllRoles = () => apiRequest("/roles");
export const createRole = (roleData) =>
  apiRequest("/roles", { method: "POST", body: JSON.stringify(roleData) });
export const updateRole = (id, roleData) =>
  apiRequest(`/roles/${id}`, { method: "PUT", body: JSON.stringify(roleData) });

// Bulletins, Studio, Proofreading & Final Approval
export const getBulletins = () => apiRequest("/bulletins");
export const createBulletin = (data) =>
  apiRequest("/bulletins", { method: "POST", body: JSON.stringify(data) });
export const updateBulletin = (id, data) =>
  apiRequest(`/bulletins/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const duplicateBulletin = (id) =>
  apiRequest(`/bulletins/${id}/duplicate`, { method: "POST" });
export const updateBulletinStatus = (id, status) =>
  apiRequest(`/bulletins/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
export const saveBulletinLayout = (id, sections) =>
  apiRequest(`/bulletins/${id}/layout`, { method: "PUT", body: JSON.stringify({ sections }) });
export const confirmDesignReview = (id, esignData) =>
  apiRequest(`/bulletins/${id}/design-confirm`, { method: "POST", body: JSON.stringify(esignData) });
export const submitBulletinProof = (id, esignData) =>
  apiRequest(`/bulletins/${id}/submit-proof`, { method: "POST", body: JSON.stringify(esignData) });
export const getQualityChecks = (id) =>
  apiRequest(`/bulletins/${id}/quality-checks`);
export const acknowledgeWarning = (id, payload) =>
  apiRequest(`/bulletins/${id}/quality-checks/ack`, { method: "POST", body: JSON.stringify(payload) });
export const addProofComment = (id, payload) =>
  apiRequest(`/bulletins/${id}/proof-comments`, { method: "POST", body: JSON.stringify(payload) });
export const resolveProofComment = (id, commentId) =>
  apiRequest(`/bulletins/${id}/proof-comments/${commentId}/resolve`, { method: "PATCH" });
export const finalBulletinDecision = (id, payload) =>
  apiRequest(`/bulletins/${id}/final-decision`, { method: "POST", body: JSON.stringify(payload) });

// Call for Articles
export const getCalls = () => apiRequest("/calls");
export const createCall = (data) =>
  apiRequest("/calls", { method: "POST", body: JSON.stringify(data) });
export const updateCall = (id, data) =>
  apiRequest(`/calls/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const callAction = (id, action) =>
  apiRequest(`/calls/${id}/action`, { method: "POST", body: JSON.stringify({ action }) });

// Articles & Editorial Workflow
export const getArticles = () => apiRequest("/articles");
export const getArticleById = (id) => apiRequest(`/articles/${id}`);
export const createArticle = (articleData) =>
  apiRequest("/articles", { method: "POST", body: JSON.stringify(articleData) });
export const updateArticle = (id, articleData) =>
  apiRequest(`/articles/${id}`, { method: "PUT", body: JSON.stringify(articleData) });
export const deleteArticle = (id) =>
  apiRequest(`/articles/${id}`, { method: "DELETE" });
export const updateArticleChecklist = (id, payload) =>
  apiRequest(`/articles/${id}/checklist`, { method: "POST", body: JSON.stringify(payload) });
export const addArticleComment = (id, payload) =>
  apiRequest(`/articles/${id}/comments`, { method: "POST", body: JSON.stringify(payload) });
export const resolveArticleComment = (id, commentId) =>
  apiRequest(`/articles/${id}/comments/${commentId}/resolve`, { method: "PATCH" });
export const assignArticleReviewer = (id, payload) =>
  apiRequest(`/articles/${id}/assign`, { method: "POST", body: JSON.stringify(payload) });
export const transitionArticle = (id, payload) =>
  apiRequest(`/articles/${id}/transition`, { method: "POST", body: JSON.stringify(payload) });
export const assignArticleToBulletin = (id, payload) =>
  apiRequest(`/articles/${id}/assign-bulletin`, { method: "POST", body: JSON.stringify(payload) });
export const downloadAttachment = (attId) =>
  apiRequest(`/articles/attachments/${attId}`);

// Workspace Modules
export const getContentLibrary = () => apiRequest("/workspace/content-library");
export const createContentRecord = (data) =>
  apiRequest("/workspace/content-library", { method: "POST", body: JSON.stringify(data) });
export const updateContentRecord = (id, data) =>
  apiRequest(`/workspace/content-library/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const reviewContentRecord = (id) =>
  apiRequest(`/workspace/content-library/${id}/review`, { method: "PATCH" });

export const getSessions = () => apiRequest("/workspace/learning-journey");
export const createSession = (data) =>
  apiRequest("/workspace/learning-journey", { method: "POST", body: JSON.stringify(data) });
export const updateSession = (id, data) =>
  apiRequest(`/workspace/learning-journey/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const reviewSession = (id) =>
  apiRequest(`/workspace/learning-journey/${id}/review`, { method: "PATCH" });

export const getRegulatory = (region) => apiRequest(`/workspace/regulatory/${region}`);
export const createRegulatory = (region, data) =>
  apiRequest(`/workspace/regulatory/${region}`, { method: "POST", body: JSON.stringify(data) });
export const updateRegulatory = (region, id, data) =>
  apiRequest(`/workspace/regulatory/${region}/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const verifyRegulatory = (region, id, esignData) =>
  apiRequest(`/workspace/regulatory/${region}/${id}/verify`, { method: "POST", body: JSON.stringify(esignData) });
export const approveRegulatory = (region, id, esignData) =>
  apiRequest(`/workspace/regulatory/${region}/${id}/approve`, { method: "POST", body: JSON.stringify(esignData) });
export const carryForwardIndian = (id, bulletinId) =>
  apiRequest(`/workspace/regulatory/indian/${id}/carry-forward`, { method: "POST", body: JSON.stringify({ bulletin_id: bulletinId }) });

export const getDirectory = () => apiRequest("/workspace/directory");
export const createDirectoryMember = (data) =>
  apiRequest("/workspace/directory", { method: "POST", body: JSON.stringify(data) });
export const updateDirectoryMember = (id, data) =>
  apiRequest(`/workspace/directory/${id}`, { method: "PUT", body: JSON.stringify(data) });

export const getPublishedEditions = () => apiRequest("/workspace/published-editions");
export const getNotifications = () => apiRequest("/workspace/notifications");
export const markNotificationRead = (id) =>
  apiRequest(`/workspace/notifications/${id}/read`, { method: "PATCH" });
export const getAnalytics = (bulletinId = "") =>
  apiRequest(`/workspace/analytics${bulletinId ? `?bulletinId=${bulletinId}` : ""}`);

export const getAdminAuditLogs = () => apiRequest("/workspace/admin/audit-logs");
export const getSystemSettings = () => apiRequest("/workspace/settings");
export const updateSystemSettings = (data) =>
  apiRequest("/workspace/settings", { method: "PUT", body: JSON.stringify(data) });
export const exportSystemBackup = () => apiRequest("/workspace/admin/backup");
