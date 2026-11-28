
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Common API request function
const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// Article APIs
export const getArticles = () =>
  apiRequest("/articles");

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
