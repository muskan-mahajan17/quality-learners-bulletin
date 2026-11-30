
const User = require("../models/User");
const Role = require("../models/Role");

// 1. Create User - Admin only through protected route
const createUser = async (req, res) => {
  try {
    const userData = req.body;

    const {
      username,
      fullName,
      email,
      password,
      department,
      role,
    } = userData;

    // Required field validation
    if (
      !username ||
      !fullName ||
      !email ||
      !password ||
      !department ||
      !role
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Password validation
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    // Validate role against database
    const roles = await Role.getAll();

    const validRole = roles.some(
      (item) => item.role_name === role
    );

    if (!validRole) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Please select an existing role.",
      });
    }

    // Create user (password is hashed inside User.create)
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
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid user ID is required",
      });
    }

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
    const id = Number(req.params.id);
    const { fullName, email, department, role } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid user ID is required",
      });
    }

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

    // Validate role against database
    const roles = await Role.getAll();

    const validRole = roles.some(
      (item) => item.role_name === role
    );

    if (!validRole) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Please select an existing role.",
      });
    }

    const existingUser = await User.getById(id);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.update(id, req.body);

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
    const id = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid user ID is required",
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Active or Inactive",
      });
    }

    const existingUser = await User.getById(id);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.updateStatus(id, status);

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

// 6. Reset User Password - Admin only
const resetUserPassword = async (req, res) => {
  try {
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

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  resetUserPassword,
};
