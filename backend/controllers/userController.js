
const User = require("../models/User");

// 1. Create User
const createUser = async (req, res) => {
  try {
    const userData = req.body;

    if (
      !userData.username ||
      !userData.fullName ||
      !userData.email ||
      !userData.password ||
      !userData.department ||
      !userData.role
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(userData.email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const result = await User.create(userData);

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
        message: "Username or email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create user",
    });
  }
};

// 2. Get All Users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.getAll();

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get Users Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

// 3. Get User By ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.getById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get User By ID Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user",
    });
  }
};

// 4. Update User
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, department, role } = req.body;

    if (!fullName || !email || !department || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email",
      });
    }

    const result = await User.update(id, req.body);

    if (result.affectedRows === 0) {
      const existingUser = await User.getById(id);

      if (!existingUser) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
    });
  } catch (error) {
    console.error("Update User Error:", error.message);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};

// 5. Update User Status
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive",
      });
    }

    const result = await User.updateStatus(id, status);

    if (result.affectedRows === 0) {
      const existingUser = await User.getById(id);

      if (!existingUser) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: `User status updated to ${status}`,
    });
  } catch (error) {
    console.error("Update User Status Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status",
    });
  }
};

// 6. Reset User Password (Admin Only)
const resetUserPassword = async (req, res) => {
  try {
    // Verify Admin role
    if (!req.user || req.user.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "Only Admin can reset user passwords",
      });
    }

    const id = Number(req.params.id);
    const { newPassword, confirmPassword } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid user ID is required",
      });
    }

    if (!newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const existingUser = await User.getById(id);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.resetPassword(id, newPassword);

    return res.status(200).json({
      success: true,
      message: "User password reset successfully",
    });
  } catch (error) {
    console.error("Reset User Password Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to reset user password",
    });
  }
};

// Export Controllers
module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  resetUserPassword,
};
