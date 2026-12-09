const bcrypt = require("bcrypt");
const { pool } = require("./db");
const { CANONICAL_DEPARTMENTS, normalizeDepartments } = require("../utils/rbac");

async function addColumnIfMissing(tableName, columnName, definition) {
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS cnt
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );
  if (rows[0].cnt === 0) {
    await pool.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` ${definition}`);
  }
}

async function initSchema() {
  // 1. Ensure core tables that might be missing in fresh setups
  await pool.query(`
    CREATE TABLE IF NOT EXISTS esign_audit_logs (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      role_name VARCHAR(100) NOT NULL,
      entity_type VARCHAR(50) NOT NULL,
      entity_id BIGINT UNSIGNED NOT NULL,
      action_code VARCHAR(100) NOT NULL,
      from_status VARCHAR(100) DEFAULT NULL,
      to_status VARCHAR(100) DEFAULT NULL,
      signature_meaning VARCHAR(255) NOT NULL,
      signature_hash CHAR(64) NOT NULL,
      signed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_esign_entity (entity_type, entity_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id INT DEFAULT NULL,
      username VARCHAR(100) DEFAULT NULL,
      role_name VARCHAR(100) DEFAULT NULL,
      action_type VARCHAR(100) NOT NULL,
      entity_type VARCHAR(80) DEFAULT NULL,
      entity_id INT DEFAULT NULL,
      details TEXT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_audit_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS system_settings (
      setting_key VARCHAR(100) NOT NULL,
      setting_value TEXT DEFAULT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (setting_key)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 2. Extend bulletins table for full editorial & studio lifecycle
  await addColumnIfMissing("bulletins", "ref_code", "VARCHAR(40) DEFAULT NULL");
  await addColumnIfMissing("bulletins", "issue_number", "INT DEFAULT NULL");
  await addColumnIfMissing("bulletins", "theme", "VARCHAR(255) DEFAULT NULL");
  await addColumnIfMissing("bulletins", "pub_month", "VARCHAR(40) DEFAULT NULL");
  await addColumnIfMissing("bulletins", "pub_year", "INT DEFAULT NULL");
  await addColumnIfMissing("bulletins", "planned_date", "DATE DEFAULT NULL");
  await addColumnIfMissing("bulletins", "submission_deadline", "DATE DEFAULT NULL");
  await addColumnIfMissing("bulletins", "review_deadline", "DATE DEFAULT NULL");
  await addColumnIfMissing("bulletins", "chief_name", "VARCHAR(150) DEFAULT 'Udaykumar K Rakibe'");
  await addColumnIfMissing("bulletins", "editorial_team", "TEXT DEFAULT NULL");
  await addColumnIfMissing("bulletins", "cover_message", "VARCHAR(255) DEFAULT NULL");
  await addColumnIfMissing("bulletins", "editorial_theme", "TEXT DEFAULT NULL");
  await addColumnIfMissing("bulletins", "revision_code", "VARCHAR(30) DEFAULT 'R01'");
  await addColumnIfMissing("bulletins", "readership", "TEXT DEFAULT NULL");
  await addColumnIfMissing("bulletins", "editorial_method", "VARCHAR(150) DEFAULT 'Learn • Un-Learn • Re-Learn™'");
  await addColumnIfMissing("bulletins", "disclaimer", "TEXT DEFAULT NULL");
  await addColumnIfMissing("bulletins", "layout_json", "LONGTEXT DEFAULT NULL");
  await addColumnIfMissing("bulletins", "layout_stage", "VARCHAR(60) DEFAULT 'Under Assembly'");
  await addColumnIfMissing("bulletins", "proof_version", "INT DEFAULT 0");
  await addColumnIfMissing("bulletins", "design_confirmed", "TINYINT(1) DEFAULT 0");
  await addColumnIfMissing("bulletins", "ack_json", "TEXT DEFAULT NULL");
  await addColumnIfMissing("bulletins", "proof_comments_json", "LONGTEXT DEFAULT NULL");
  await addColumnIfMissing("bulletins", "history_json", "LONGTEXT DEFAULT NULL");

  // 3. Extend articles table for full submission & review workflow
  await addColumnIfMissing("articles", "ref_code", "VARCHAR(40) DEFAULT NULL");
  await addColumnIfMissing("articles", "bulletin_id", "INT DEFAULT NULL");
  await addColumnIfMissing("articles", "subtitle", "VARCHAR(255) DEFAULT NULL");
  await addColumnIfMissing("articles", "author_name", "VARCHAR(150) DEFAULT NULL");
  await addColumnIfMissing("articles", "coauthor_name", "VARCHAR(150) DEFAULT NULL");
  await addColumnIfMissing("articles", "designation", "VARCHAR(150) DEFAULT NULL");
  await addColumnIfMissing("articles", "organization", "VARCHAR(150) DEFAULT NULL");
  await addColumnIfMissing("articles", "author_email", "VARCHAR(150) DEFAULT NULL");
  await addColumnIfMissing("articles", "linkedin_url", "VARCHAR(255) DEFAULT NULL");
  await addColumnIfMissing("articles", "supporting_notes", "TEXT DEFAULT NULL");
  await addColumnIfMissing("articles", "coi_details", "TEXT DEFAULT NULL");
  await addColumnIfMissing("articles", "declarations_json", "TEXT DEFAULT NULL");
  await addColumnIfMissing("articles", "owner_user_id", "INT DEFAULT NULL");
  await addColumnIfMissing("articles", "current_version", "INT DEFAULT 0");
  await addColumnIfMissing("articles", "accepted_version", "INT DEFAULT 0");
  await addColumnIfMissing("articles", "assigned_reviewer_id", "INT DEFAULT NULL");
  await addColumnIfMissing("articles", "assigned_reviewer_name", "VARCHAR(150) DEFAULT NULL");
  await addColumnIfMissing("articles", "review_checks_json", "TEXT DEFAULT NULL");
  await addColumnIfMissing("articles", "history_json", "LONGTEXT DEFAULT NULL");
  await addColumnIfMissing("articles", "deferred_to_bulletin_id", "INT DEFAULT NULL");
  await addColumnIfMissing("articles", "submitted_at", "TIMESTAMP NULL DEFAULT NULL");

  // 4. Extend submissions & published_editions & notifications
  await addColumnIfMissing("submissions", "bulletin_id", "INT DEFAULT NULL");
  await addColumnIfMissing("submissions", "current_stage", "VARCHAR(100) DEFAULT 'Submitted'");
  await addColumnIfMissing("submissions", "version_number", "INT DEFAULT 1");

  await addColumnIfMissing("published_editions", "bulletin_title", "VARCHAR(255) DEFAULT NULL");
  await addColumnIfMissing("published_editions", "theme", "VARCHAR(255) DEFAULT NULL");
  await addColumnIfMissing("published_editions", "pub_month", "VARCHAR(40) DEFAULT NULL");
  await addColumnIfMissing("published_editions", "pub_year", "INT DEFAULT NULL");
  await addColumnIfMissing("published_editions", "published_by_name", "VARCHAR(150) DEFAULT NULL");
  await addColumnIfMissing("published_editions", "snapshot_json", "LONGTEXT DEFAULT NULL");

  await addColumnIfMissing("notifications", "target_type", "VARCHAR(60) DEFAULT NULL");
  await addColumnIfMissing("notifications", "target_id", "INT DEFAULT NULL");
  await addColumnIfMissing("notifications", "target_role", "VARCHAR(100) DEFAULT NULL");

  // 5. Create domain tables for remaining SRD modules
  await pool.query(`
    CREATE TABLE IF NOT EXISTS calls_for_articles (
      id INT NOT NULL AUTO_INCREMENT,
      ref_code VARCHAR(40) NOT NULL,
      bulletin_id INT DEFAULT NULL,
      theme VARCHAR(255) NOT NULL,
      topics TEXT DEFAULT NULL,
      guidelines TEXT NOT NULL,
      word_count VARCHAR(120) DEFAULT NULL,
      reference_req VARCHAR(255) DEFAULT NULL,
      deadline DATE DEFAULT NULL,
      coordinator VARCHAR(150) DEFAULT NULL,
      categories_json TEXT DEFAULT NULL,
      targets_json TEXT DEFAULT NULL,
      responses_json TEXT DEFAULT NULL,
      status VARCHAR(40) DEFAULT 'Draft',
      history_json LONGTEXT DEFAULT NULL,
      created_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS editorial_comments (
      id INT NOT NULL AUTO_INCREMENT,
      article_id INT NOT NULL,
      version_number INT DEFAULT 1,
      section_name VARCHAR(120) DEFAULT 'Main article body',
      quoted_text TEXT DEFAULT NULL,
      comment_text TEXT NOT NULL,
      author_user_id INT DEFAULT NULL,
      author_name VARCHAR(150) DEFAULT NULL,
      author_role VARCHAR(100) DEFAULT NULL,
      is_resolved TINYINT(1) DEFAULT 0,
      resolved_by VARCHAR(150) DEFAULT NULL,
      resolved_at TIMESTAMP NULL DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_comment_article (article_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS content_library (
      id INT NOT NULL AUTO_INCREMENT,
      ref_code VARCHAR(40) NOT NULL,
      bulletin_id INT DEFAULT NULL,
      content_type VARCHAR(150) NOT NULL,
      title VARCHAR(255) NOT NULL,
      owner_name VARCHAR(150) DEFAULT NULL,
      source_info TEXT DEFAULT NULL,
      body LONGTEXT NOT NULL,
      status VARCHAR(50) DEFAULT 'Draft',
      version_number INT DEFAULT 1,
      history_json LONGTEXT DEFAULT NULL,
      created_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS learning_journey (
      id INT NOT NULL AUTO_INCREMENT,
      ref_code VARCHAR(40) NOT NULL,
      bulletin_id INT DEFAULT NULL,
      title VARCHAR(255) NOT NULL,
      speaker_name VARCHAR(150) NOT NULL,
      speaker_id INT DEFAULT NULL,
      designation VARCHAR(150) DEFAULT NULL,
      organization VARCHAR(150) DEFAULT NULL,
      session_date DATE DEFAULT NULL,
      session_type VARCHAR(100) DEFAULT 'Mentor Talk',
      season VARCHAR(40) DEFAULT NULL,
      session_number VARCHAR(40) DEFAULT NULL,
      key_message TEXT DEFAULT NULL,
      summary LONGTEXT NOT NULL,
      learnings TEXT DEFAULT NULL,
      regulatory_learning TEXT DEFAULT NULL,
      reflection TEXT DEFAULT NULL,
      source_info TEXT DEFAULT NULL,
      speaker_linkedin VARCHAR(255) DEFAULT NULL,
      is_scheduled_preview TINYINT(1) DEFAULT 0,
      preview_note TEXT DEFAULT NULL,
      status VARCHAR(50) DEFAULT 'Draft',
      history_json LONGTEXT DEFAULT NULL,
      created_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  await addColumnIfMissing("learning_journey", "speaker_linkedin", "VARCHAR(255) DEFAULT NULL");
  await addColumnIfMissing("learning_journey", "is_scheduled_preview", "TINYINT(1) DEFAULT 0");
  await addColumnIfMissing("learning_journey", "preview_note", "TEXT DEFAULT NULL");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS regulatory_updates (
      id INT NOT NULL AUTO_INCREMENT,
      ref_code VARCHAR(40) NOT NULL,
      region_type ENUM('Global','Indian') NOT NULL,
      bulletin_id INT DEFAULT NULL,
      title_or_company VARCHAR(255) NOT NULL,
      agency_or_authority VARCHAR(150) NOT NULL,
      event_date DATE DEFAULT NULL,
      marcs_cms VARCHAR(100) DEFAULT NULL,
      fei_number VARCHAR(100) DEFAULT NULL,
      inspection_dates VARCHAR(150) DEFAULT NULL,
      country VARCHAR(100) DEFAULT NULL,
      product_category VARCHAR(150) DEFAULT NULL,
      regulation_theme VARCHAR(150) DEFAULT NULL,
      legal_status VARCHAR(100) DEFAULT NULL,
      summary_observations TEXT NOT NULL,
      action_taken TEXT DEFAULT NULL,
      impact TEXT DEFAULT NULL,
      key_learning TEXT DEFAULT NULL,
      learn_note TEXT DEFAULT NULL,
      unlearn_note TEXT DEFAULT NULL,
      relearn_note TEXT DEFAULT NULL,
      expected_action TEXT DEFAULT NULL,
      proactive_rec TEXT DEFAULT NULL,
      source_url VARCHAR(500) DEFAULT NULL,
      source_ref TEXT DEFAULT NULL,
      previous_ref VARCHAR(150) DEFAULT NULL,
      major_deficiencies TEXT DEFAULT NULL,
      contributor_credit VARCHAR(200) DEFAULT NULL,
      is_verified TINYINT(1) DEFAULT 0,
      verified_by VARCHAR(150) DEFAULT NULL,
      verified_at TIMESTAMP NULL DEFAULT NULL,
      status VARCHAR(60) DEFAULT 'Unverified',
      history_json LONGTEXT DEFAULT NULL,
      created_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  await addColumnIfMissing("regulatory_updates", "major_deficiencies", "TEXT DEFAULT NULL");
  await addColumnIfMissing("regulatory_updates", "contributor_credit", "VARCHAR(200) DEFAULT NULL");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contributors_directory (
      id INT NOT NULL AUTO_INCREMENT,
      ref_code VARCHAR(40) NOT NULL,
      user_id INT DEFAULT NULL,
      full_name VARCHAR(150) NOT NULL,
      professional_title VARCHAR(150) DEFAULT NULL,
      designation VARCHAR(150) DEFAULT NULL,
      organization VARCHAR(150) DEFAULT NULL,
      specialization VARCHAR(255) DEFAULT NULL,
      email VARCHAR(150) DEFAULT NULL,
      linkedin_url VARCHAR(255) DEFAULT NULL,
      editorial_role VARCHAR(100) DEFAULT NULL,
      status ENUM('Active','Inactive') DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS attachments (
      id INT NOT NULL AUTO_INCREMENT,
      entity_type VARCHAR(50) NOT NULL,
      entity_id INT NOT NULL,
      file_name VARCHAR(255) NOT NULL,
      mime_type VARCHAR(150) NOT NULL,
      file_size INT NOT NULL,
      file_data LONGTEXT NOT NULL,
      uploaded_by INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_att_entity (entity_type, entity_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS proofreading_records (
      id INT NOT NULL AUTO_INCREMENT,
      bulletin_id INT NOT NULL,
      check_key VARCHAR(120) NOT NULL,
      check_level VARCHAR(40) NOT NULL,
      message TEXT NOT NULL,
      is_acknowledged TINYINT(1) DEFAULT 0,
      acknowledged_by VARCHAR(150) DEFAULT NULL,
      justification TEXT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_proofcheck (bulletin_id, check_key)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS final_bulletin_approvals (
      id INT NOT NULL AUTO_INCREMENT,
      bulletin_id INT NOT NULL,
      proof_version INT NOT NULL,
      approver_user_id INT NOT NULL,
      approver_name VARCHAR(150) NOT NULL,
      decision VARCHAR(60) NOT NULL,
      remarks TEXT DEFAULT NULL,
      signature_hash CHAR(64) DEFAULT NULL,
      audit_id BIGINT UNSIGNED DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 6. Seed all 10 SRD roles in `roles` table if missing
  const srdRoles = [
    ["System Administrator", "Manages users, roles, backups, and system settings"],
    ["Editorial Coordinator", "Creates bulletins, calls for articles, and coordinates workflow"],
    ["Contributor / Author", "Drafts, submits, and revises articles"],
    ["Section Editor", "Screens submissions, manages checklists, and reviews content"],
    ["Technical Reviewer", "Verifies technical accuracy of submitted articles"],
    ["Fact Checker", "Verifies references, citations, and regulatory sources"],
    ["Editor-in-Chief", "Makes final editorial acceptance, rejection, or revision decisions"],
    ["Graphics & Design Editor", "Assembles bulletin layouts and submits proofs in Studio"],
    ["Final Publication Approver", "Inspects final proof and authorizes edition publication"],
    ["Reader", "Reads and downloads published bulletin editions"],
  ];

  for (const [roleName, description] of srdRoles) {
    await pool.query(
      `INSERT IGNORE INTO roles (role_name, description) VALUES (?, ?)`,
      [roleName, description]
    );
  }

  // 7. Seed default prefix setting if missing
  await pool.query(
    `INSERT IGNORE INTO system_settings (setting_key, setting_value) VALUES ('bulletin_prefix', 'BLQ')`
  );

  // 8. Seed ready-to-use demo accounts for every role (only if username not already present)
  const defaultHash = await bcrypt.hash("Password@123", 10);
  const demoUsers = [
    ["sysadmin", "System Administrator", "sysadmin@qualitylearners.com", "Administration", "System Administrator"],
    ["coordinator", "QA Editorial Coordinator", "coordinator@qualitylearners.com", "Editorial", "Editorial Coordinator"],
    ["author1", "Demo Contributor", "author1@qualitylearners.com", "Quality Assurance", "Contributor / Author"],
    ["section_editor", "Section Editor", "section@qualitylearners.com", "Editorial", "Section Editor"],
    ["tech_reviewer", "Technical Reviewer", "tech@qualitylearners.com", "Quality Assurance", "Technical Reviewer"],
    ["fact_checker", "Fact Checker", "fact@qualitylearners.com", "Regulatory Affairs", "Fact Checker"],
    ["uday_eic", "Udaykumar K Rakibe", "eic@qualitylearners.com", "Editorial", "Editor-in-Chief"],
    ["design_editor", "Graphics & Design Editor", "design@qualitylearners.com", "Publishing", "Graphics & Design Editor"],
    ["final_approver", "Final Publication Approver", "approver@qualitylearners.com", "Publishing", "Final Publication Approver"],
    ["reader1", "Bulletin Reader", "reader@qualitylearners.com", "Learning & Development", "Reader"],
  ];

  for (const [username, fullName, email, department, role] of demoUsers) {
    const [existing] = await pool.execute(
      "SELECT id FROM users WHERE username = ? OR email = ?",
      [username, email]
    );
    if (existing.length === 0) {
      await pool.execute(
        `INSERT INTO users (username, full_name, email, password, department, role, status)
         VALUES (?, ?, ?, ?, ?, ?, 'Active')`,
        [username, fullName, email, defaultHash, department, role]
      );
    }
  }

  // Ensure relational user_roles junction table exists and backfill existing primary roles
  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_roles (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id INT NOT NULL,
      role_name VARCHAR(100) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_user_role (user_id, role_name),
      KEY idx_user_roles_user (user_id),
      KEY idx_user_roles_role (role_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    INSERT IGNORE INTO user_roles (user_id, role_name)
    SELECT id, role FROM users
    WHERE role IS NOT NULL AND TRIM(role) <> ''
  `);

  // Widen users.department to accommodate multi-department display strings & seed departments
  const [deptColInfo] = await pool.execute(
    `SELECT CHARACTER_MAXIMUM_LENGTH AS maxLen
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'users'
       AND COLUMN_NAME = 'department'`
  );
  if (deptColInfo[0] && Number(deptColInfo[0].maxLen || 0) < 500) {
    await pool.query(`ALTER TABLE users MODIFY COLUMN department VARCHAR(1000) NOT NULL DEFAULT 'General'`);
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS departments (
      id INT NOT NULL AUTO_INCREMENT,
      department_name VARCHAR(150) NOT NULL,
      display_order INT DEFAULT 0,
      description VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_department_name (department_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  for (let i = 0; i < CANONICAL_DEPARTMENTS.length; i += 1) {
    await pool.query(
      `INSERT INTO departments (department_name, display_order)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE display_order = VALUES(display_order)`,
      [CANONICAL_DEPARTMENTS[i], i + 1]
    );
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_departments (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id INT NOT NULL,
      department_name VARCHAR(150) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_user_department (user_id, department_name),
      KEY idx_user_departments_user (user_id),
      KEY idx_user_departments_name (department_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const [existingDeptUsers] = await pool.query(`
    SELECT u.id, u.department
    FROM users u
    WHERE u.department IS NOT NULL
      AND TRIM(u.department) <> ''
      AND LOWER(TRIM(u.department)) <> 'general'
      AND NOT EXISTS (SELECT 1 FROM user_departments ud WHERE ud.user_id = u.id)
  `);
  for (const row of existingDeptUsers) {
    const depts = normalizeDepartments(row.department);
    for (const deptName of depts) {
      await pool.execute(
        `INSERT IGNORE INTO user_departments (user_id, department_name) VALUES (?, ?)`,
        [row.id, deptName]
      );
    }
  }

  // 9. Seed initial baseline bulletin/directory/session/regulatory data ONLY if bulletins table is empty
  const [bCount] = await pool.query("SELECT COUNT(*) AS cnt FROM bulletins");
  if (bCount[0].cnt === 0) {
    await pool.query(
      `INSERT INTO bulletins (ref_code, issue_number, bulletin_title, edition_name, theme, pub_month, pub_year, planned_date, submission_deadline, review_deadline, chief_name, description, cover_message, status)
       VALUES
       ('BLQ-004', 4, 'Quality Learners™ Bulletin — Issue 4', 'Issue 4', 'From Capability to Culture', 'November', 2026, '2026-11-05', '2026-10-20', '2026-10-30', 'Udaykumar K Rakibe', 'Reference archive issue bringing together technical scholarship, Sunday Learning Journey sessions and regulatory intelligence.', 'Learn • Un-Learn • Re-Learn™', 'Published'),
       ('BLQ-005', 5, 'Quality Learners Bulletin Issue 5', 'Issue 5', 'Quality in everyday practice', 'December', 2026, '2026-12-20', '2026-12-06', '2026-12-15', 'Udaykumar K Rakibe', 'Active issue open for manuscript submissions and editorial review.', 'Learn • Un-Learn • Re-Learn™', 'Open for Submissions')`
    );

    const [b4Rows] = await pool.query("SELECT id FROM bulletins WHERE ref_code = 'BLQ-004' LIMIT 1");
    const [b5Rows] = await pool.query("SELECT id FROM bulletins WHERE ref_code = 'BLQ-005' LIMIT 1");
    const b4Id = b4Rows[0]?.id || 1;
    const b5Id = b5Rows[0]?.id || 2;

    await pool.query(
      `INSERT INTO published_editions (bulletin_id, edition_number, bulletin_title, theme, pub_month, pub_year, published_by_name, publication_date, status, snapshot_json)
       VALUES (?, 4, 'Quality Learners™ Bulletin — Issue 4', 'From Capability to Culture', 'November', 2026, 'Udaykumar K Rakibe', NOW(), 'Published', ?)`,
      [
        b4Id,
        JSON.stringify({
          issue: {
            id: b4Id,
            ref_code: "BLQ-004",
            issue_number: 4,
            bulletin_title: "Quality Learners™ Bulletin — Issue 4",
            theme: "From Capability to Culture",
            pub_month: "November",
            pub_year: 2026,
            chief_name: "Udaykumar K Rakibe",
          },
          sections: [
            { title: "Cover Page", type: "Cover Page", content: "From Capability to Culture\nQuality Learners™ Bulletin — Issue 4\nNovember 2026" },
            { title: "About This Issue", type: "About This Issue", content: "Reference archive edition prepared for Quality Learners™ Bulletin Management System." },
            { title: "Featured Articles", type: "Featured Articles", items: [{ title: "Osmolality: Principles, Measurement and Troubleshooting", author: "Pankaj Kumar Srivastava" }, { title: "Digital Quality Systems and Data Integrity", author: "Rajendra N. Dadhich" }] },
          ],
        }),
      ]
    );

    await pool.query(
      `INSERT IGNORE INTO calls_for_articles (ref_code, bulletin_id, theme, topics, guidelines, word_count, reference_req, deadline, coordinator, categories_json, targets_json, responses_json, status)
       VALUES ('CFA-001', ?, 'Quality in everyday practice', 'Peer learning, GMP culture, and CAPA effectiveness', 'Submit an original manuscript with proper references and conflict-of-interest declaration.', '800–1,500 words', 'Cite regulatory guidelines and peer-reviewed sources', '2026-12-06', 'QA Editorial Coordinator', ?, ?, '{}', 'Open')`,
      [b5Id, JSON.stringify(["Featured Technical Article", "Member Contribution", "Case Study"]), JSON.stringify(["author1", "E02"])]
    );

    await pool.query(
      `INSERT IGNORE INTO contributors_directory (ref_code, full_name, designation, organization, specialization, email, editorial_role, status)
       VALUES
       ('MEM-001', 'Demo Contributor', 'QA Specialist', 'Quality Learners', 'Quality Systems', 'author1@qualitylearners.com', 'Contributor / Author', 'Active'),
       ('MEM-002', 'Udaykumar K Rakibe', 'Editor-in-Chief', 'Quality Learners', 'Pharmaceutical Quality & GMP', 'eic@qualitylearners.com', 'Editor-in-Chief', 'Active'),
       ('MEM-003', 'Pankaj Kumar Srivastava', 'Principal Scientist', 'Pharma Excellence', 'Analytical Quality', 'pankaj@example.com', 'Contributor / Author', 'Active'),
       ('MEM-004', 'Dr Sanjit Singh Lamba', 'Managing Partner', 'Trillyum Consulting', 'Supply Chain Resilience', 'sanjit@example.com', 'Contributor / Author', 'Active')`
    );

    await pool.query(
      `INSERT IGNORE INTO learning_journey (ref_code, bulletin_id, title, speaker_name, session_date, session_type, summary, source_info, status)
       VALUES
       ('QL26/310', ?, 'Supply chain resilience', 'Dr Sanjit Singh Lamba', '2026-10-25', 'Mentor Talk', 'Discusses continuity planning and integrating quality considerations into supply-chain decisions.', 'Quality Learners™ Bulletin, BLQ-004, §6', 'Reviewed')`,
      [b4Id]
    );

    await pool.query(
      `INSERT IGNORE INTO regulatory_updates (ref_code, region_type, bulletin_id, title_or_company, agency_or_authority, event_date, marcs_cms, regulation_theme, summary_observations, source_url, is_verified, verified_by, status)
       VALUES
       ('BLQ004-FDA-735284', 'Global', ?, 'SnugZ USA, Inc.', 'U.S. Food and Drug Administration', '2026-09-28', '735284', 'Laboratory investigations', 'Concerns with retesting, complaint investigations and oversight by the Quality Unit.', 'https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters', 0, NULL, 'Unverified')`,
      [b4Id]
    );

    await pool.query(
      `INSERT IGNORE INTO regulatory_updates (ref_code, region_type, bulletin_id, title_or_company, agency_or_authority, event_date, legal_status, summary_observations, source_ref, previous_ref, is_verified, status)
       VALUES
       ('BLQ004-IND-001', 'Indian', ?, 'Proposed lindane prohibition', 'DTAB', '2026-08-27', 'Recommendation', 'DTAB recommended prohibiting manufacture, sale and import of lindane and formulations containing it.', 'Quality Learners™ Bulletin, BLQ-004, §8.1', 'Issue 3', 0, 'Re-verification required')`,
      [b4Id]
    );

    await pool.query(
      `INSERT IGNORE INTO content_library (ref_code, bulletin_id, content_type, title, owner_name, source_info, body, status)
       VALUES
       ('BLQ004-CNT-1', ?, 'Executive Summary', 'Capability and culture', 'Quality Learners™ Bulletin', 'BLQ-004 §1', 'Identifies evidence integrity, repeat findings and technical discipline as shared editorial themes.', 'Reviewed')`,
      [b4Id]
    );
  }
}

module.exports = { initSchema };
