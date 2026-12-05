const User = require("../models/User");
const Role = require("../models/Role");
const {
  CANONICAL_ROLES,
  CANONICAL_DEPARTMENTS,
  normalizeRole,
  normalizeRoles,
  normalizeDepartments,
  recordAuditLog,
} = require("../utils/rbac");

const createUser = async (req, res) => {
  try {
    const userData = req.body;
    const username = String(userData.username || "").trim();
    const fullName = String(userData.fullName || userData.full_name || "").trim();
    const email = String(userData.email || "").trim().toLowerCase();
    const password = String(userData.password || "");
    const assignedDepartments = normalizeDepartments(
      Array.isArray(userData.departments) && userData.departments.length > 0
        ? userData.departments
        : userData.department
    );
    const departmentSummary = assignedDepartments.join(", ") || "General";
    const assignedRoles = normalizeRoles(
      Array.isArray(userData.roles) && userData.roles.length > 0 ? userData.roles : userData.role
    );
    const primaryRole = assignedRoles[0] || "";
    const status = ["Active", "Inactive"].includes(userData.status) ? userData.status : "Active";

    if (!username || !fullName || !email || !password || assignedRoles.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Username, full name, email, password, and at least one role are required.",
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
    const validRoleSet = new Set([
      ...CANONICAL_ROLES,
      ...roles.map((item) => normalizeRole(item.role_name)),
    ]);
    const invalidRoles = assignedRoles.filter((r) => !validRoleSet.has(r));
    if (invalidRoles.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid role(s): ${invalidRoles.join(", ")}. Please select valid roles.`,
      });
    }

    const dbDepartments = await User.getAllDepartments();
    const validDeptSet = new Set([
      ...CANONICAL_DEPARTMENTS,
      ...dbDepartments.map((d) => String(d.department_name || "").trim()),
    ]);
    const invalidDepts = assignedDepartments.filter((d) => !validDeptSet.has(d));
    if (invalidDepts.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid department(s): ${invalidDepts.join(", ")}. Please select valid departments.`,
      });
    }

    const result = await User.create({
      username,
      fullName,
      email,
      password,
      department: departmentSummary,
      departments: assignedDepartments,
      role: primaryRole,
      roles: assignedRoles,
      status,
    });

    await recordAuditLog({
      user: req.user,
      actionType: "USER_CREATED",
      entityType: "USER",
      entityId: result.insertId,
      details: `Created user ${username} with role(s): ${assignedRoles.join(", ")}${
        assignedDepartments.length > 0 ? ` | department(s): ${assignedDepartments.join(", ")}` : ""
      } (${status})`,
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully!",
      userId: result.insertId,
      role: primaryRole,
      roles: assignedRoles,
      department: departmentSummary,
      departments: assignedDepartments,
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
      users: users.map((u) => {
        const assigned = normalizeRoles(u.roles?.length ? u.roles : u.role);
        const assignedDepts = normalizeDepartments(
          u.departments?.length ? u.departments : u.department
        );
        return {
          ...u,
          role: assigned[0] || normalizeRole(u.role),
          roles: assigned,
          department: assignedDepts.join(", ") || u.department || "General",
          departments: assignedDepts,
        };
      }),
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
    const assigned = normalizeRoles(user.roles?.length ? user.roles : user.role);
    const assignedDepts = normalizeDepartments(
      user.departments?.length ? user.departments : user.department
    );
    return res.status(200).json({
      success: true,
      user: {
        ...user,
        role: assigned[0] || normalizeRole(user.role),
        roles: assigned,
        department: assignedDepts.join(", ") || user.department || "General",
        departments: assignedDepts,
      },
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
    const hasDepartmentsInput =
      Array.isArray(req.body.departments) ||
      (req.body.department !== undefined && req.body.department !== null);
    const assignedDepartments = normalizeDepartments(
      Array.isArray(req.body.departments) ? req.body.departments : req.body.department
    );
    const assignedRoles = normalizeRoles(
      Array.isArray(req.body.roles) && req.body.roles.length > 0 ? req.body.roles : req.body.role
    );
    const primaryRole = assignedRoles[0] || "";
    const status = req.body.status;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Valid user ID is required" });
    }
    if (!fullName || !email || assignedRoles.length === 0) {
      return res.status(400).json({ success: false, message: "Full name, email, and at least one role are required" });
    }
    if (status && !["Active", "Inactive"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be Active or Inactive" });
    }

    const roles = await Role.getAll();
    const validRoleSet = new Set([
      ...CANONICAL_ROLES,
      ...roles.map((item) => normalizeRole(item.role_name)),
    ]);
    const invalidRoles = assignedRoles.filter((r) => !validRoleSet.has(r));
    if (invalidRoles.length > 0) {
      return res.status(400).json({ success: false, message: `Invalid role(s): ${invalidRoles.join(", ")}.` });
    }

    const existingUser = await User.getById(id);
    if (!existingUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const effectiveDepartments = hasDepartmentsInput
      ? assignedDepartments
      : normalizeDepartments(
          existingUser.departments?.length ? existingUser.departments : existingUser.department
        );
    const dbDepartments = await User.getAllDepartments();
    const existingDeptSet = new Set(
      normalizeDepartments(
        existingUser.departments?.length ? existingUser.departments : existingUser.department
      )
    );
    const validDeptSet = new Set([
      ...CANONICAL_DEPARTMENTS,
      ...dbDepartments.map((d) => String(d.department_name || "").trim()),
      ...existingDeptSet,
    ]);
    const invalidDepts = effectiveDepartments.filter((d) => !validDeptSet.has(d));
    if (invalidDepts.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid department(s): ${invalidDepts.join(", ")}.`,
      });
    }
    const departmentSummary = effectiveDepartments.join(", ") || "General";

    await User.update(id, {
      fullName,
      email,
      department: departmentSummary,
      departments: effectiveDepartments,
      role: primaryRole,
      roles: assignedRoles,
      status,
    });
    await recordAuditLog({
      user: req.user,
      actionType: "USER_UPDATED",
      entityType: "USER",
      entityId: id,
      details: `Updated user ${existingUser.username} -> role(s): ${assignedRoles.join(", ")}${
        effectiveDepartments.length > 0
          ? `, department(s): ${effectiveDepartments.join(", ")}`
          : ""
      }${status ? ", status: " + status : ""}`,
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      role: primaryRole,
      roles: assignedRoles,
      department: departmentSummary,
      departments: effectiveDepartments,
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

const getDepartments = async (req, res) => {
  try {
    const departments = await User.getAllDepartments();
    return res.status(200).json({
      success: true,
      count: departments.length,
      departments,
    });
  } catch (error) {
    console.error("Get Departments Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch departments",
    });
  }
};

const createDepartment = async (req, res) => {
  try {
    const departmentName = String(
      req.body.departmentName || req.body.department_name || ""
    ).trim();
    const description = String(req.body.description || "").trim();

    if (!departmentName) {
      return res.status(400).json({
        success: false,
        message: "Department name is required.",
      });
    }

    const department = await User.createDepartment({ departmentName, description });
    await recordAuditLog({
      user: req.user,
      actionType: "DEPARTMENT_CREATED",
      entityType: "DEPARTMENT",
      entityId: department.id,
      details: `Created department: ${departmentName}`,
    });

    return res.status(201).json({
      success: true,
      message: "Department added successfully.",
      department,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Department already exists.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to create department.",
    });
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  resetUserPassword,
  getDepartments,
  createDepartment,
};
