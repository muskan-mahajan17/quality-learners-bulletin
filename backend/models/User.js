const { pool } = require("../config/db");
const bcrypt = require("bcrypt");
const {
  CANONICAL_DEPARTMENTS,
  normalizeRoles,
  normalizeDepartments,
} = require("../utils/rbac");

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

async function syncUserDepartments(conn, userId, departmentsList) {
  const cleanDepts = normalizeDepartments(departmentsList);
  await conn.execute("DELETE FROM user_departments WHERE user_id = ?", [userId]);
  for (const deptName of cleanDepts) {
    await conn.execute(
      "INSERT IGNORE INTO user_departments (user_id, department_name) VALUES (?, ?)",
      [userId, deptName]
    );
  }
  return cleanDepts;
}

async function attachRolesToUsers(rows) {
  if (!rows || rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => "?").join(",");
  const roleMap = new Map();
  const deptMap = new Map();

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

  try {
    const [deptRows] = await pool.execute(
      `SELECT user_id, department_name FROM user_departments WHERE user_id IN (${placeholders}) ORDER BY id ASC`,
      ids
    );
    for (const row of deptRows) {
      if (!deptMap.has(row.user_id)) deptMap.set(row.user_id, []);
      deptMap.get(row.user_id).push(row.department_name);
    }
  } catch {
    // Fallback cleanly if user_departments table has not been initialized yet
  }

  return rows.map((u) => {
    const assigned = normalizeRoles(
      roleMap.get(u.id)?.length ? roleMap.get(u.id) : u.role
    );
    const assignedDepts = normalizeDepartments(
      deptMap.get(u.id)?.length ? deptMap.get(u.id) : u.department
    );
    return {
      ...u,
      role: assigned[0] || u.role,
      roles: assigned,
      department: assignedDepts.join(", ") || u.department || "General",
      departments: assignedDepts,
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
      departments,
      role,
      roles,
      status = "Active",
    } = userData;

    const assignedRoles = normalizeRoles(roles?.length ? roles : role);
    const primaryRole = assignedRoles[0] || role;
    const assignedDepartments = normalizeDepartments(
      Array.isArray(departments) && departments.length > 0 ? departments : department
    );
    const departmentSummary = assignedDepartments.join(", ") || "General";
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
          departmentSummary,
          primaryRole,
          ["Active", "Inactive"].includes(status) ? status : "Active",
        ]
      );

      await syncUserRoles(conn, result.insertId, assignedRoles);
      await syncUserDepartments(conn, result.insertId, assignedDepartments);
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
    const { email, department, departments, role, roles, status } = userData;
    const assignedRoles = normalizeRoles(roles?.length ? roles : role);
    const primaryRole = assignedRoles[0] || role;
    const hasDepartmentsInput =
      Array.isArray(departments) || (department !== undefined && department !== null);
    const assignedDepartments = normalizeDepartments(
      Array.isArray(departments) ? departments : department
    );
    const departmentSummary = assignedDepartments.join(", ") || "General";

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        `UPDATE users
         SET full_name = ?, email = ?, department = ?, role = ?, status = COALESCE(?, status)
         WHERE id = ?`,
        [fullName, email, departmentSummary, primaryRole, status || null, id]
      );

      if (assignedRoles.length > 0) {
        await syncUserRoles(conn, id, assignedRoles);
      }
      if (hasDepartmentsInput) {
        await syncUserDepartments(conn, id, assignedDepartments);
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

  async getAllDepartments() {
    try {
      const [rows] = await pool.execute(
        `SELECT id, department_name, display_order, description
         FROM departments
         ORDER BY display_order ASC, id ASC`
      );
      if (rows.length > 0) return rows;
    } catch {
      // Fallback cleanly if departments table has not been initialized yet
    }
    return CANONICAL_DEPARTMENTS.map((name, idx) => ({
      id: idx + 1,
      department_name: name,
      display_order: idx + 1,
      description: null,
    }));
  },

  async createDepartment({ departmentName, description = null }) {
    const cleanName = String(departmentName || "").trim();
    const [maxRows] = await pool.execute(
      `SELECT COALESCE(MAX(display_order), 0) AS maxOrder FROM departments`
    );
    const nextOrder = Number(maxRows[0]?.maxOrder || 0) + 1;
    const [result] = await pool.execute(
      `INSERT INTO departments (department_name, display_order, description)
       VALUES (?, ?, ?)`,
      [cleanName, nextOrder, description || null]
    );
    return {
      id: result.insertId,
      department_name: cleanName,
      display_order: nextOrder,
      description: description || null,
    };
  },
};

module.exports = User;
