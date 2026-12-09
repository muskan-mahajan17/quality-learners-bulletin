
const { pool } = require("../config/db");

const Permission = {
  // Create a new permission
  async create(permissionData) {
    const { permissionName, description } = permissionData;

    const [result] = await pool.execute(
      `INSERT INTO permissions (permission_name, description)
       VALUES (?, ?)`,
      [permissionName, description || null]
    );

    return result;
  },

  // Get all permissions
  async getAll() {
    const [permissions] = await pool.execute(
      `SELECT * FROM permissions ORDER BY id DESC`
    );

    return permissions;
  },

  // Get a permission by ID
  async getById(id) {
    const [permissions] = await pool.execute(
      `SELECT * FROM permissions WHERE id = ?`,
      [id]
    );

    return permissions[0];
  },

  // Update an existing permission
  async update(id, permissionData) {
    const { permissionName, description } = permissionData;

    const [result] = await pool.execute(
      `UPDATE permissions
       SET permission_name = ?, description = ?
       WHERE id = ?`,
      [permissionName, description || null, id]
    );

    return result;
  },

  // Delete a permission
  async delete(id) {
    const [result] = await pool.execute(
      `DELETE FROM permissions WHERE id = ?`,
      [id]
    );

    return result;
  },
};

module.exports = Permission;
