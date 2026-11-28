
const { pool } = require("../config/db");

const Role = {
  // Create a new role
  async create(roleData) {
    const { roleName, description } = roleData;

    const [result] = await pool.execute(
      `INSERT INTO roles (role_name, description)
       VALUES (?, ?)`,
      [roleName, description || null]
    );

    return result;
  },

  // Get all roles
  async getAll() {
    const [roles] = await pool.execute(
      `SELECT * FROM roles ORDER BY id DESC`
    );

    return roles;
  },

  // Get a role by ID
  async getById(id) {
    const [roles] = await pool.execute(
      `SELECT * FROM roles WHERE id = ?`,
      [id]
    );

    return roles[0];
  },

  // Update an existing role
  async update(id, roleData) {
    const { roleName, description } = roleData;

    const [result] = await pool.execute(
      `UPDATE roles
       SET role_name = ?, description = ?
       WHERE id = ?`,
      [roleName, description || null, id]
    );

    return result;
  },

  // Delete a role
  async delete(id) {
    const [result] = await pool.execute(
      `DELETE FROM roles WHERE id = ?`,
      [id]
    );

    return result;
  },
  // Assign permissions to a role
async assignPermissions(roleId, permissionIds) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Remove existing permissions
    await connection.execute(
      `DELETE FROM role_permissions WHERE role_id = ?`,
      [roleId]
    );

    // Insert newly selected permissions
    for (const permissionId of permissionIds) {
      await connection.execute(
        `INSERT INTO role_permissions (role_id, permission_id)
         VALUES (?, ?)`,
        [roleId, permissionId]
      );
    }

    await connection.commit();

    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
},
// Get permissions assigned to a role
async getAssignedPermissions(roleId) {
  const [permissions] = await pool.execute(
    `SELECT permission_id
     FROM role_permissions
     WHERE role_id = ?`,
    [roleId]
  );

  return permissions.map((item) => item.permission_id);
},
};

module.exports = Role;
