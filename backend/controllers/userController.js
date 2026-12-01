const User = require("../models/User");
const Role = require("../models/Role");
const { normalizeRole, recordAuditLog } = require("../utils/rbac");

const createUser = async (req, res) => {
  try {
    const userData = req.body;
    const username = String(userData.username || "").trim();
    const fullName = String(userData.fullName || userData.full_name || "").trim();
    const email = String(userData.email || "").trim().toLowerCase();
    const password = String(userData.password || "");
    const department = String(userData.department || "General").trim();
    const role = normalizeRole(userData.role);
    const status = ["Active", "Inactive"].includes(userData.status) ? userData.status : "Active";

    if (!username || !fullName || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Username, full name, email, password, and role are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const roles = await Role.getAll();
    const validRole = roles.some((item) => normalizeRole(item.role_name) === role);
    if (!validRole) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Please select an existing role.",
      });
    }

    const result = await User.create({
      username,
      fullName,
      email,
      password,
      department,
      role,
      status,
    });

    await recordAuditLog({
      user: req.user,
      actionType: "USER_CREATED",
      entityType: "USER",
      entityId: result.insertId,
      details: `Created user ${username} with role ${role} (${status})`,
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully!",
      userId: result.insertId,
    });
  } catch (error) {
    console.error("Create User Error:", error.message);
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Username or email already exists.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to create user.",
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.getAll();
    return res.status(200).json({
      success: true,
      count: users.length,
      users: users.map((u) => ({ ...u, role: normalizeRole(u.role) })),
    });
  } catch (error) {
    console.error("Get Users Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Valid user ID is required" });
    }
    const user = await User.getById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({
      success: true,
      user: { ...user, role: normalizeRole(user.role) },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch user" });
  }
};

const updateUser = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const fullName = String(req.body.fullName || req.body.full_name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const department = String(req.body.department || "General").trim();
    const role = normalizeRole(req.body.role);
    const status = req.body.status;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Valid user ID is required" });
    }
    if (!fullName || !email || !role) {
      return res.status(400).json({ success: false, message: "Full name, email, and role are required" });
    }
    if (status && !["Active", "Inactive"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be Active or Inactive" });
    }

    const roles = await Role.getAll();
    if (!roles.some((item) => normalizeRole(item.role_name) === role)) {
      return res.status(400).json({ success: false, message: "Invalid role." });
    }

    const existingUser = await User.getById(id);
    if (!existingUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await User.update(id, { fullName, email, department, role, status });
    await recordAuditLog({
      user: req.user,
      actionType: "USER_UPDATED",
      entityType: "USER",
      entityId: id,
      details: `Updated user ${existingUser.username} -> role: ${role}${status ? ", status: " + status : ""}`,
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Email already exists" });
    }
    return res.status(500).json({ success: false, message: "Failed to update user" });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Valid user ID is required" });
    }
    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be Active or Inactive" });
    }
    if (req.user.id === id && status === "Inactive") {
      return res.status(400).json({ success: false, message: "You cannot deactivate your own active admin account." });
    }

    const existingUser = await User.getById(id);
    if (!existingUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await User.updateStatus(id, status);
    await recordAuditLog({
      user: req.user,
      actionType: "USER_STATUS_CHANGED",
      entityType: "USER",
      entityId: id,
      details: `User ${existingUser.username} status -> ${status}`,
    });

    return res.status(200).json({
      success: true,
      message: `User status updated to ${status}`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update user status" });
  }
};

const resetUserPassword = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { newPassword, confirmPassword } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Valid user ID is required" });
    }
    if (!newPassword || !confirmPassword) {
      return res.status(400).json({ success: false, message: "New password and confirm password are required" });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: "Password must contain at least 8 characters" });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: "Passwords do not match" });
    }

    const existingUser = await User.getById(id);
    if (!existingUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await User.resetPassword(id, newPassword);
    await recordAuditLog({
      user: req.user,
      actionType: "USER_PASSWORD_RESET",
      entityType: "USER",
      entityId: id,
      details: `Admin reset password for ${existingUser.username}`,
    });

    return res.status(200).json({
      success: true,
      message: "User password reset successfully",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to reset user password" });
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  resetUserPassword,
};
