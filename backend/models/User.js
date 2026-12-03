const { pool } = require("../config/db");
const bcrypt = require("bcrypt");
const { normalizeRoles } = require("../utils/rbac");

async function syncUserRoles(conn, userId, rolesList) {
  const cleanRoles = normalizeRoles(rolesList);
  await conn.execute("DELETE FROM user_roles WHERE user_id = ?", [userId]);
  for (const roleName of cleanRoles) {
    await conn.execute(
      "INSERT IGNORE INTO user_roles (user_id, role_name) VALUES (?, ?)",
      [userId, roleName]
    );
  }
  return cleanRoles;
}

async function attachRolesToUsers(rows) {
  if (!rows || rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => "?").join(",");
  let roleMap = new Map();

  try {
    const [roleRows] = await pool.execute(
      `SELECT user_id, role_name FROM user_roles WHERE user_id IN (${placeholders}) ORDER BY id ASC`,
      ids
    );
    for (const row of roleRows) {
      if (!roleMap.has(row.user_id)) roleMap.set(row.user_id, []);
      roleMap.get(row.user_id).push(row.role_name);
    }
  } catch {
    // Fallback cleanly if user_roles table has not been initialized yet
  }

  return rows.map((u) => {
    const assigned = normalizeRoles(
      roleMap.get(u.id)?.length ? roleMap.get(u.id) : u.role
    );
    return {
      ...u,
      role: assigned[0] || u.role,
      roles: assigned,
    };
  });
}

const User = {
  async create(userData) {
    const {
      username,
      fullName,
      email,
      password,
      department,
      role,
      roles,
      status = "Active",
    } = userData;

    const assignedRoles = normalizeRoles(roles?.length ? roles : role);
    const primaryRole = assignedRoles[0] || role;
    const hashedPassword = await bcrypt.hash(password, 10);

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        `INSERT INTO users
        (username, full_name, email, password, department, role, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          username,
          fullName,
          email,
          hashedPassword,
          department || "General",
          primaryRole,
          ["Active", "Inactive"].includes(status) ? status : "Active",
        ]
      );

      await syncUserRoles(conn, result.insertId, assignedRoles);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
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

    return attachRolesToUsers(users);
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

    const enriched = await attachRolesToUsers(users);
    return enriched[0];
  },

  async update(id, userData) {
    const fullName = userData.fullName || userData.full_name;
    const { email, department, role, roles, status } = userData;
    const assignedRoles = normalizeRoles(roles?.length ? roles : role);
    const primaryRole = assignedRoles[0] || role;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        `UPDATE users
         SET full_name = ?, email = ?, department = ?, role = ?, status = COALESCE(?, status)
         WHERE id = ?`,
        [fullName, email, department || "General", primaryRole, status || null, id]
      );

      if (assignedRoles.length > 0) {
        await syncUserRoles(conn, id, assignedRoles);
      }
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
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

    const enriched = await attachRolesToUsers(users);
    return enriched[0];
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
