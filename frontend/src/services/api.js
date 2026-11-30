
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Login ka token sessionStorage ya localStorage se lena
const getToken = () => {
  return (
    sessionStorage.getItem("token") ||
    localStorage.getItem("token")
  );
};

// Common API request function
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

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Article APIs
export const getArticles = () => apiRequest("/articles");

export const getArticleById = (id) =>
  apiRequest(`/articles/${id}`);

export const createArticle = (articleData) =>
  apiRequest("/articles", {
    method: "POST",
    body: JSON.stringify(articleData),
  });

export const updateArticle = (id, articleData) =>
  apiRequest(`/articles/${id}`, {
    method: "PUT",
    body: JSON.stringify(articleData),
  });

export const deleteArticle = (id) =>
  apiRequest(`/articles/${id}`, {
    method: "DELETE",
  });

// Admin User APIs
export const getAllUsers = () =>
  apiRequest("/users");

export const createUser = (userData) =>
  apiRequest("/users", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const updateUserStatus = (id, status) =>
  apiRequest(`/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

  // Admin: Reset user password
export const resetUserPassword = (id, passwordData) =>
  apiRequest(`/users/${id}/reset-password`, {
    method: "PATCH",
    body: JSON.stringify(passwordData),
  });

  export const getAllRoles = () =>
  apiRequest("/roles");