const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");
const { normalizeRole, normalizeRoles, getAllowedModules, recordAuditLog, createNotification } = require("../utils/rbac");

const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    const user = await User.findByUsername(String(username).trim());
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    if (user.status !== "Active") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Please contact the System Administrator.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const roles = normalizeRoles(user.roles?.length ? user.roles : user.role);
    const canonicalRole = roles[0] || normalizeRole(user.role);
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: canonicalRole,
        roles,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    await recordAuditLog({
      user: { id: user.id, username: user.username, canonicalRole, roles },
      actionType: "USER_LOGIN",
      entityType: "USER",
      entityId: user.id,
      details: `Logged in with role(s): ${roles.join(", ")}`,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        email: user.email,
        department: user.department,
        departments: user.departments || [],
        role: canonicalRole,
        roles,
        rawRole: user.role,
        status: user.status,
        allowedModules: getAllowedModules(roles),
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

const logoutUser = async (req, res) => {
  if (req.user) {
    await recordAuditLog({
      user: req.user,
      actionType: "USER_LOGOUT",
      entityType: "USER",
      entityId: req.user.id,
      details: "User logged out",
    });
  }
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      username: req.user.username,
      fullName: req.user.fullName,
      email: req.user.email,
      department: req.user.department,
      departments: req.user.departments || [],
      role: req.user.canonicalRole,
      roles: req.user.roles,
      status: "Active",
      allowedModules: req.user.allowedModules,
    },
  });
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password, new password, and confirm password are required.",
      });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters.",
      });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New passwords do not match.",
      });
    }

    const [rows] = await pool.execute("SELECT password FROM users WHERE id = ?", [req.user.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const valid = await bcrypt.compare(currentPassword, rows[0].password);
    if (!valid) {
      return res.status(401).json({ success: false, message: "Current password is incorrect." });
    }

    await User.resetPassword(req.user.id, newPassword);
    await recordAuditLog({
      user: req.user,
      actionType: "PASSWORD_CHANGED",
      entityType: "USER",
      entityId: req.user.id,
      details: "User changed their own password",
    });

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Change Password Error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to change password." });
  }
};

const forgotPasswordRequest = async (req, res) => {
  try {
    const { username } = req.body;
    if (!username || !String(username).trim()) {
      return res.status(400).json({ success: false, message: "Username is required." });
    }
    const user = await User.findByUsername(String(username).trim());
    if (user) {
      await createNotification({
        targetRole: "System Administrator",
        title: "Password Reset Requested",
        message: `User "${user.username}" (${user.full_name}) requested a password reset.`,
        type: "Warning",
        targetType: "USER",
        targetId: user.id,
      });
      await recordAuditLog({
        user: { id: user.id, username: user.username, canonicalRole: normalizeRole(user.role) },
        actionType: "FORGOT_PASSWORD_REQUEST",
        entityType: "USER",
        entityId: user.id,
        details: "Password reset requested from login screen",
      });
    }
    return res.status(200).json({
      success: true,
      message: "If that username exists, a password reset request has been sent to the System Administrator.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to process password reset request." });
  }
};

module.exports = {
  loginUser,
  logoutUser,
  getCurrentUser,
  changePassword,
  forgotPasswordRequest,
};
