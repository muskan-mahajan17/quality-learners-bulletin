
const { pool } = require("../config/db");
const bcrypt = require("bcrypt");

const User = {
  // 1. Create User
  async create(userData) {
    const {
      username,
      fullName,
      email,
      password,
      department,
      role,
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
        department,
        role,
        "Active",
      ]
    );

    return result;
  },

  // 2. Get All Users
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

  // 3. Get User By ID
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

  // 4. Update User
  async update(id, userData) {
    const {
      fullName,
      email,
      department,
      role,
    } = userData;

    const [result] = await pool.execute(
      `UPDATE users
       SET full_name = ?, email = ?, department = ?, role = ?
       WHERE id = ?`,
      [fullName, email, department, role, id]
    );

    return result;
  },

  // 5. Update User Status
  async updateStatus(id, status) {
    const [result] = await pool.execute(
      `UPDATE users
       SET status = ?
       WHERE id = ?`,
      [status, id]
    );

    return result;
  },

  // 6. Find User By Username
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

  // 7. Reset User Password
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
