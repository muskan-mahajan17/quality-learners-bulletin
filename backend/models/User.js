const { pool } = require("../config/db");
const bcrypt = require("bcrypt");

const User = {
  async create(userData) {
    const {
      username,
      fullName,
      email,
      password,
      department,
      role,
      status = "Active",
    } = userData;

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      `INSERT INTO users
      (username, full_name, email, password, department, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        username,
        fullName,
        email,
        hashedPassword,
        department || "General",
        role,
        ["Active", "Inactive"].includes(status) ? status : "Active",
      ]
    );

    return result;
  },

  async getAll() {
    const [users] = await pool.execute(
      `SELECT
        id,
        username,
        full_name,
        email,
        department,
        role,
        status,
        created_at
      FROM users
      ORDER BY id DESC`
    );

    return users;
  },

  async getById(id) {
    const [users] = await pool.execute(
      `SELECT
        id,
        username,
        full_name,
        email,
        department,
        role,
        status,
        created_at
      FROM users
      WHERE id = ?`,
      [id]
    );

    return users[0];
  },

  async update(id, userData) {
    const fullName = userData.fullName || userData.full_name;
    const { email, department, role, status } = userData;

    const [result] = await pool.execute(
      `UPDATE users
       SET full_name = ?, email = ?, department = ?, role = ?, status = COALESCE(?, status)
       WHERE id = ?`,
      [fullName, email, department || "General", role, status || null, id]
    );

    return result;
  },

  async updateStatus(id, status) {
    const [result] = await pool.execute(
      `UPDATE users
       SET status = ?
       WHERE id = ?`,
      [status, id]
    );

    return result;
  },

  async findByUsername(username) {
    const [users] = await pool.execute(
      `SELECT
        id,
        username,
        full_name,
        email,
        password,
        department,
        role,
        status
      FROM users
      WHERE username = ?`,
      [username]
    );

    return users[0];
  },

  async resetPassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const [result] = await pool.execute(
      `UPDATE users
       SET password = ?
       WHERE id = ?`,
      [hashedPassword, id]
    );

    return result;
  },
};

module.exports = User;
