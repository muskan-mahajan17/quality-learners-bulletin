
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
};

module.exports = Role;
