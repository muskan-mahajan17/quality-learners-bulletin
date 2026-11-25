const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const articleRoutes = require("./routes/articleRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const editorialWorkflowRoutes = require("./routes/editorialWorkflowRoutes");
const publishingRoutes = require("./routes/publishingRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/articles", articleRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/editorial-workflow", editorialWorkflowRoutes);
app.use("/api/publishing", publishingRoutes);

// Test API
app.get("/", (req, res) => {
  res.send("Quality Learners Bulletin Backend is Running!");
});

// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();