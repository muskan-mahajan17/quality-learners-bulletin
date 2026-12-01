const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { normalizeRole, getAllowedModules } = require("../utils/rbac");

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Authentication token is required.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.getById(decoded.id);

    if (!user || user.status !== "Active") {
      return res.status(401).json({
        success: false,
        message: "Account is inactive or no longer exists.",
      });
    }

    const canonicalRole = normalizeRole(user.role);

    req.user = {
      ...decoded,
      id: user.id,
      username: user.username,
      fullName: user.full_name,
      email: user.email,
      department: user.department,
      role: canonicalRole,
      rawRole: user.role,
      canonicalRole,
      allowedModules: getAllowedModules(canonicalRole),
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session token. Please log in again.",
    });
  }
};

const authorizeRoles = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.flat().map(normalizeRole);
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }
    if (!normalizedAllowed.includes(req.user.canonicalRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${normalizedAllowed.join(" or ")}.`,
      });
    }
    next();
  };
};

const verifyAdmin = authorizeRoles("System Administrator");
const verifySystemAdministrator = verifyAdmin;

module.exports = verifyToken;
module.exports.verifyToken = verifyToken;
module.exports.authorizeRoles = authorizeRoles;
module.exports.verifyAdmin = verifyAdmin;
module.exports.verifySystemAdministrator = verifySystemAdministrator;
