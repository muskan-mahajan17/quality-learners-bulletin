
const Role = require("../models/Role");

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
};
