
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

const authRoutes = require("./routes/authRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());


// Test API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Quality Learners Backend is running!",
  });
});

// Article APIs
app.use("/api/articles", articleRoutes);

// Submission APIs
app.use("/api/submissions", submissionRoutes);

// Editorial APIs
app.use("/api/editorial-workflows", editorialWorkflowRoutes);

// Publishing APIs
app.use("/api/publishing", publishingRoutes);

// User APIs
app.use("/api/users", userRoutes);

// Authentication APIs
app.use("/api/auth", authRoutes);

// Start server after MySQL database connection
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
