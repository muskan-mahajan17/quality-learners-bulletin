
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify token + check latest user details from database
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get latest user details from database
    const user = await User.getById(decoded.id);

    if (!user || user.status !== "Active") {
      return res.status(401).json({
        success: false,
        message: "Account is inactive or no longer exists",
      });
    }

    // Use latest database role, not old token role
    req.user = {
      ...decoded,
      id: user.id,
      username: user.username,
      role: user.role,
    };

    next();
  } catch (error) {
    console.error("Authentication Error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid token or authentication failed",
    });
  }
};

// Allow only Admin users
const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "Admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin permission required",
    });
  }

  next();
};
// Allow only System Administrator
const verifySystemAdministrator = (req, res, next) => {
  if (!req.user || req.user.role !== "System Administrator") {
    return res.status(403).json({
      success: false,
      message: "Access denied. System Administrator permission required",
    });
  }

  next();
};
module.exports = verifyToken;
module.exports.verifyAdmin = verifyAdmin;
module.exports.verifySystemAdministrator = verifySystemAdministrator;
