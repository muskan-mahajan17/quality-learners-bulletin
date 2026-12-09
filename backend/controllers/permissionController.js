
const Permission = require("../models/Permission");

// Create a new permission
const createPermission = async (req, res) => {
  try {
    const { permissionName, description } = req.body;

    if (!permissionName) {
      return res.status(400).json({
        success: false,
        message: "Permission name is required",
      });
    }

    const result = await Permission.create({
      permissionName,
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Permission created successfully",
      permissionId: result.insertId,
    });
  } catch (error) {
    console.error("Create Permission Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create permission",
    });
  }
};

// Get all permissions
const getAllPermissions = async (req, res) => {
  try {
    const permissions = await Permission.getAll();

    return res.status(200).json({
      success: true,
      count: permissions.length,
      permissions,
    });
  } catch (error) {
    console.error("Get Permissions Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch permissions",
    });
  }
};

// Get a permission by ID
const getPermissionById = async (req, res) => {
  try {
    const permission = await Permission.getById(req.params.id);

    if (!permission) {
      return res.status(404).json({
        success: false,
        message: "Permission not found",
      });
    }

    return res.status(200).json({
      success: true,
      permission,
    });
  } catch (error) {
    console.error("Get Permission Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch permission",
    });
  }
};

// Update an existing permission
const updatePermission = async (req, res) => {
  try {
    const { permissionName, description } = req.body;

    if (!permissionName) {
      return res.status(400).json({
        success: false,
        message: "Permission name is required",
      });
    }

    const result = await Permission.update(req.params.id, {
      permissionName,
      description,
    });

    if (result.affectedRows === 0) {
      const existingPermission = await Permission.getById(req.params.id);

      if (!existingPermission) {
        return res.status(404).json({
          success: false,
          message: "Permission not found",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Permission updated successfully",
    });
  } catch (error) {
    console.error("Update Permission Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update permission",
    });
  }
};

// Delete a permission
const deletePermission = async (req, res) => {
  try {
    const result = await Permission.delete(req.params.id);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Permission not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Permission deleted successfully",
    });
  } catch (error) {
    console.error("Delete Permission Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete permission",
    });
  }
};

module.exports = {
  createPermission,
  getAllPermissions,
  getPermissionById,
  updatePermission,
  deletePermission,
};
