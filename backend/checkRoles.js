
require("dotenv").config();

const { pool } = require("./config/db");

async function checkRoleUsage() {
  try {
    const [rows] = await pool.execute(
      `SELECT
        r.id,
        r.role_name,
        COUNT(u.id) AS total_users
       FROM roles r
       LEFT JOIN users u ON u.role = r.role_name
       GROUP BY r.id, r.role_name
       ORDER BY r.id`
    );

    console.table(rows);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await pool.end();
  }
}

checkRoleUsage();
