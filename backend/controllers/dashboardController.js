
const { pool } = require("../config/db");

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    // Get user statistics
    const [userStats] = await pool.execute(`
      SELECT
        COUNT(*) AS totalUsers,
        SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS activeUsers,
        SUM(CASE WHEN status = 'Inactive' THEN 1 ELSE 0 END) AS inactiveUsers
      FROM users
    `);

    // Get total roles
    const [roleStats] = await pool.execute(`
      SELECT COUNT(*) AS totalRoles
      FROM roles
    `);

    // Get total permissions
    const [permissionStats] = await pool.execute(`
      SELECT COUNT(*) AS totalPermissions
      FROM permissions
    `);

    // Return dashboard statistics
    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      dashboard: {
        totalUsers: userStats[0].totalUsers,
        activeUsers: Number(userStats[0].activeUsers),
        inactiveUsers: Number(userStats[0].inactiveUsers),
        totalRoles: roleStats[0].totalRoles,
        totalPermissions: permissionStats[0].totalPermissions,
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

module.exports = {
  getDashboardStats,
};
