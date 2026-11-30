// Import required packages
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Import MySQL database connection
const { connectDB } = require("./config/db");

// Import Article Routes
const articleRoutes = require("./routes/articleRoutes");

// Import Submission Routes
const submissionRoutes = require("./routes/submissionRoutes");

// Import Editorial Workflow Routes
const editorialWorkflowRoutes = require("./routes/editorialWorkflowRoutes");

// Import Publishing Routes
const publishingRoutes = require("./routes/publishingRoutes");

// Import User Routes
const userRoutes = require("./routes/userRoutes");

// Import Permission Routes
const permissionRoutes = require("./routes/permissionRoutes");

// Import Authentication Routes
const authRoutes = require("./routes/authRoutes");

// Import Role Routes
const roleRoutes = require("./routes/roleRoutes");

// Import Dashboard Routes
const dashboardRoutes = require("./routes/dashboardRoutes");

// Initialize Express application
const app = express();

// Configure application middleware
app.use(cors());
app.use(express.json());

// Test API to check server status
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Quality Learners Backend is running!",
  });
});

// Register Article APIs
app.use("/api/articles", articleRoutes);

// Register Submission APIs
app.use("/api/submissions", submissionRoutes);

// Register Editorial Workflow APIs
app.use("/api/editorial-workflows", editorialWorkflowRoutes);

// Register Publishing APIs
app.use("/api/publishing", publishingRoutes);

// Register User APIs
app.use("/api/users", userRoutes);

// Register Authentication APIs
app.use("/api/auth", authRoutes);

// Register Role APIs
app.use("/api/roles", roleRoutes);

// Register Permission APIs
app.use("/api/permissions", permissionRoutes);

// Register Dashboard APIs
app.use("/api/dashboard", dashboardRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// Start server after establishing database connection
const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing in environment variables");
    process.exit(1);
  }

  await connectDB();

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

// Execute server startup
startServer();