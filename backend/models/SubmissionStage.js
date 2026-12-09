
const { pool: db } = require("../config/db");

// Get active workflow stage by key
const getStageByKey = async (stageKey, connection = db) => {
  const [rows] = await connection.query(
    `SELECT *
     FROM workflow_stage_definitions
     WHERE stage_key = ? AND is_active = 1
     LIMIT 1`,
    [stageKey]
  );

  return rows[0] || null;
};

// Get active user by role
const getActiveUserByRole = async (role, connection = db) => {
  const [rows] = await connection.query(
    `SELECT id, username, full_name, email, role
     FROM users
     WHERE role = ? AND status = 'Active'
     ORDER BY id ASC
     LIMIT 1`,
    [role]
  );

  return rows[0] || null;
};

// Create stage assignment
const createAssignment = async (connection, data) => {
  const {
    submission_id,
    stage_id,
    assigned_user_id,
    assigned_by,
  } = data;

  const [result] = await connection.query(
    `INSERT INTO submission_stage_assignments
     (submission_id, stage_id, assigned_user_id, assigned_by, assignment_status)
     VALUES (?, ?, ?, ?, 'Assigned')`,
    [
      submission_id,
      stage_id,
      assigned_user_id,
      assigned_by || null,
    ]
  );

  return result.insertId;
};

// Save action history
const createAction = async (connection, data) => {
  const {
    submission_id,
    stage_id,
    assignment_id,
    actor_user_id,
    action,
    previous_status,
    new_status,
    comments,
  } = data;

  const [result] = await connection.query(
    `INSERT INTO submission_stage_actions
     (submission_id, stage_id, assignment_id, actor_user_id,
      action, previous_status, new_status, comments)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      submission_id,
      stage_id,
      assignment_id || null,
      actor_user_id,
      action,
      previous_status || null,
      new_status || null,
      comments || null,
    ]
  );

  return result.insertId;
};

// Get all assignments for a submission
const getAssignmentsBySubmissionId = async (submissionId) => {
  const [rows] = await db.query(
    `SELECT
       a.*,
       s.stage_key,
       s.stage_name,
       s.required_role,
       u.full_name AS assigned_user_name
     FROM submission_stage_assignments a
     INNER JOIN workflow_stage_definitions s ON s.id = a.stage_id
     INNER JOIN users u ON u.id = a.assigned_user_id
     WHERE a.submission_id = ?
     ORDER BY s.stage_order ASC, a.id ASC`,
    [submissionId]
  );

  return rows;
};

// Get action history for a submission
const getActionsBySubmissionId = async (submissionId) => {
  const [rows] = await db.query(
    `SELECT
       a.*,
       s.stage_name,
       u.full_name AS actor_name,
       u.role AS actor_role
     FROM submission_stage_actions a
     INNER JOIN workflow_stage_definitions s ON s.id = a.stage_id
     INNER JOIN users u ON u.id = a.actor_user_id
     WHERE a.submission_id = ?
     ORDER BY a.created_at ASC, a.id ASC`,
    [submissionId]
  );

  return rows;
};

module.exports = {
  getStageByKey,
  getActiveUserByRole,
  createAssignment,
  createAction,
  getAssignmentsBySubmissionId,
  getActionsBySubmissionId,
};
