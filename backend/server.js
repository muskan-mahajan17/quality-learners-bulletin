const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./config/db");
const { initSchema } = require("./config/initSchema");

const articleRoutes = require("./routes/articleRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const editorialWorkflowRoutes = require("./routes/editorialWorkflowRoutes");
const publishingRoutes = require("./routes/publishingRoutes");
const userRoutes = require("./routes/userRoutes");
const permissionRoutes = require("./routes/permissionRoutes");
const authRoutes = require("./routes/authRoutes");
const roleRoutes = require("./routes/roleRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const bulletinRoutes = require("./routes/bulletinRoutes");
const callRoutes = require("./routes/callRoutes");
const workspaceRoutes = require("./routes/workspaceRoutes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "25mb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Quality Learners Backend is running!",
  });
});

app.use("/api/articles", articleRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/editorial-workflows", editorialWorkflowRoutes);
app.use("/api/publishing", publishingRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/permissions", permissionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/bulletins", bulletinRoutes);
app.use("/api/calls", callRoutes);
app.use("/api/workspace", workspaceRoutes);

const startServer = async () => {
  await connectDB();
  await initSchema();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
};

startServer();
