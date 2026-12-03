
const Role = require("../models/Role");
const User = require("../models/User");
const { normalizeRoles } = require("../utils/rbac");

// Create a new role
const createRole = async (req, res) => {
  try {
    const { roleName, description } = req.body;

    if (!roleName) {
      return res.status(400).json({
        success: false,
        message: "Role name is required",
      });
    }

    const result = await Role.create({ roleName, description });

    return res.status(201).json({
      success: true,
      message: "Role created successfully",
      roleId: result.insertId,
    });
  } catch (error) {
    console.error("Create Role Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create role",
    });
  }
};

// Get all roles
const getAllRoles = async (req, res) => {
  try {
    const roles = await Role.getAll();

    return res.status(200).json({
      success: true,
      count: roles.length,
      roles,
    });
  } catch (error) {
    console.error("Get Roles Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch roles",
    });
  }
};

// Get a role by ID
const getRoleById = async (req, res) => {
  try {
    const role = await Role.getById(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    return res.status(200).json({
      success: true,
      role,
    });
  } catch (error) {
    console.error("Get Role Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch role",
    });
  }
};

// Update an existing role
const updateRole = async (req, res) => {
  try {
    const { roleName, description } = req.body;

    if (!roleName) {
      return res.status(400).json({
        success: false,
        message: "Role name is required",
      });
    }

    const result = await Role.update(req.params.id, {
      roleName,
      description,
    });

    if (result.affectedRows === 0) {
      const existingRole = await Role.getById(req.params.id);

      if (!existingRole) {
        return res.status(404).json({
          success: false,
          message: "Role not found",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Role updated successfully",
    });
  } catch (error) {
    console.error("Update Role Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update role",
    });
  }
};

// Assign permissions to a role
const assignRolePermissions = async (req, res) => {
  try {
    const roleId = Number(req.params.id);
    const { permissionIds } = req.body;

    if (
      !Number.isInteger(roleId) ||
      roleId <= 0 ||
      !Array.isArray(permissionIds) ||
      !permissionIds.every(
        (id) => Number.isInteger(id) && id > 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid role ID and permission IDs are required",
      });
    }

    const role = await Role.getById(roleId);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    await Role.assignPermissions(roleId, permissionIds);

    return res.status(200).json({
      success: true,
      message: "Permissions assigned successfully",
    });
  } catch (error) {
    console.error("Assign Permissions Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to assign permissions",
    });
  }
};

// Get permissions assigned to a role
const getRolePermissions = async (req, res) => {
  try {
    const roleId = Number(req.params.id);

    if (!Number.isInteger(roleId) || roleId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid role ID is required",
      });
    }

    const role = await Role.getById(roleId);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    const permissionIds = await Role.getAssignedPermissions(roleId);

    return res.status(200).json({
      success: true,
      permissionIds,
    });
  } catch (error) {
    console.error("Get Role Permissions Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch role permissions",
    });
  }
};

// Get permissions of the currently logged-in user
const getMyPermissions = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.getById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const roles = await Role.getAll();
    const userRoleNames = normalizeRoles(user.roles?.length ? user.roles : user.role);

    const matchedRoles = roles.filter((item) => userRoleNames.includes(item.role_name));

    if (!matchedRoles.length) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    const permissionSet = new Set();
    for (const r of matchedRoles) {
      const ids = await Role.getAssignedPermissions(r.id);
      for (const pid of ids || []) permissionSet.add(pid);
    }

    return res.status(200).json({
      success: true,
      permissionIds: Array.from(permissionSet),
    });
  } catch (error) {
    console.error("Get My Permissions Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user permissions",
    });
  }
};

// Delete a role
const deleteRole = async (req, res) => {
  try {
    const result = await Role.delete(req.params.id);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Role deleted successfully",
    });
  } catch (error) {
    console.error("Delete Role Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete role",
    });
  }
};

module.exports = {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  assignRolePermissions,
  getRolePermissions,
  getMyPermissions,
};
