const express = require("express");
const router = express.Router();
const {
  loginUser,
  logoutUser,
  createUserByAdmin,
} = require("../controllers/authController");
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authorization token required",
    });
  }

  try {
    const token = authHeader.split(" ")[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

const allowAdmin = (req, res, next) => {
  const adminRoles = ["Admin", "System Administrator"];
  if (!adminRoles.includes(req.user?.role)) {
    return res.status(403).json({
      success: false,
      message: "Only Admin can create users",
    });
  }
  next();
};

router.post("/login", loginUser);
router.post("/logout", protect, logoutUser);
router.post("/users", protect, allowAdmin, createUserByAdmin);

module.exports = router;