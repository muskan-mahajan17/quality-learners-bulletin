const { pool } = require("../config/db");
const { performESign } = require("../utils/esign");
const { recordAuditLog, createNotification } = require("../utils/rbac");

const CHECK_LABELS = [
  "Formatting checked",
  "Technical accuracy assessed",
  "References checked",
  "Sources verified",
  "Conflict of interest checked",
];

const ROLE_ALLOWED_CHECKS = {
  "Editorial Coordinator": [0, 4],
  "Section Editor": [0, 4],
  "Technical Reviewer": [1],
  "Fact Checker": [2, 3],
  "Editor-in-Chief": [],
};

const STAGE_RULES = {
  Submitted: {
    roles: ["Editorial Coordinator", "Section Editor"],
    forward: "Under Editorial Screening",
    toRole: "Section Editor",
  },
  Resubmitted: {
    roles: ["Editorial Coordinator", "Section Editor"],
    forward: "Under Editorial Screening",
    toRole: "Section Editor",
  },
  "Under Editorial Screening": {
    roles: ["Editorial Coordinator", "Section Editor"],
    forward: "Under Technical Review",
    toRole: "Technical Reviewer",
    needChecks: [0, 4],
    back: "Submitted",
    backRole: "Editorial Coordinator",
  },
  "Under Technical Review": {
    roles: ["Technical Reviewer"],
    forward: "Under Fact Checking",
    toRole: "Fact Checker",
    needChecks: [1],
    back: "Under Editorial Screening",
    backRole: "Section Editor",
  },
  "Under Fact Checking": {
    roles: ["Fact Checker"],
    forward: "Awaiting Editor-in-Chief Decision",
    toRole: "Editor-in-Chief",
    needChecks: [2, 3],
    back: "Under Technical Review",
    backRole: "Technical Reviewer",
  },
  "Awaiting Editor-in-Chief Decision": {
    roles: ["Editor-in-Chief"],
    back: "Under Technical Review",
    backRole: "Technical Reviewer",
  },
};

function parseJson(v, fb) {
  if (!v) return fb;
  if (typeof v !== "string") return v;
  try {
    return JSON.parse(v);
  } catch {
    return fb;
  }
}

async function hydrateArticles(rows) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => "?").join(",");

  const [versions] = await pool.query(
    `SELECT * FROM article_versions WHERE article_id IN (${placeholders}) ORDER BY version_number DESC`,
    ids
  );
  const [comments] = await pool.query(
    `SELECT * FROM editorial_comments WHERE article_id IN (${placeholders}) ORDER BY id DESC`,
    ids
  );
  const [attachments] = await pool.query(
    `SELECT id, entity_id, file_name, mime_type, file_size, created_at FROM attachments WHERE entity_type = 'ARTICLE' AND entity_id IN (${placeholders})`,
    ids
  );
  const [esigns] = await pool.query(
    `SELECT e.*, u.full_name AS signed_by_name FROM esign_audit_logs e LEFT JOIN users u ON u.id = e.user_id WHERE e.entity_type = 'ARTICLE' AND e.entity_id IN (${placeholders}) ORDER BY e.id DESC`,
    ids
  );

  return rows.map((r) => ({
    ...r,
    declarations: parseJson(r.declarations_json, [false, false, false, false]),
    review_checks: parseJson(r.review_checks_json, {
      version: r.current_version || 0,
      values: [false, false, false, false, false],
    }),
    history: parseJson(r.history_json, []),
    versions: versions.filter((v) => v.article_id === r.id),
    comments: comments.filter((c) => c.article_id === r.id),
    attachments: attachments.filter((a) => a.entity_id === r.id),
    esign_logs: esigns.filter((e) => e.entity_id === r.id),
  }));
}

const STAFF_VISIBILITY_ROLES = [
  "System Administrator",
  "Editorial Coordinator",
  "Section Editor",
  "Technical Reviewer",
  "Fact Checker",
  "Editor-in-Chief",
  "Graphics & Design Editor",
  "Final Publication Approver",
];

const getAllArticles = async (req, res) => {
  try {
    let query = `
      SELECT a.*, b.ref_code AS bulletin_ref, b.bulletin_title
      FROM articles a
      LEFT JOIN bulletins b ON b.id = a.bulletin_id
    `;
    const params = [];

    if (!req.user.hasRole(...STAFF_VISIBILITY_ROLES)) {
      if (req.user.hasRole("Contributor / Author")) {
        query += " WHERE a.owner_user_id = ? OR a.author_email = ?";
        params.push(req.user.id, req.user.email);
      } else {
        query += " WHERE a.status = 'Published'";
      }
    }

    query += " ORDER BY a.updated_at DESC, a.id DESC";
    const [rows] = await pool.execute(query, params);
    const articles = await hydrateArticles(rows);

    return res.status(200).json({
      success: true,
      count: articles.length,
      articles,
    });
  } catch (error) {
    console.error("Get articles error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch articles." });
  }
};

const getArticleById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute(
      `SELECT a.*, b.ref_code AS bulletin_ref, b.bulletin_title
       FROM articles a
       LEFT JOIN bulletins b ON b.id = a.bulletin_id
       WHERE a.id = ?`,
      [id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: "Article not found." });

    const article = rows[0];
    if (!req.user.hasRole(...STAFF_VISIBILITY_ROLES)) {
      if (req.user.hasRole("Contributor / Author")) {
        if (article.owner_user_id !== req.user.id && article.author_email !== req.user.email) {
          return res.status(403).json({ success: false, message: "You are not authorized to view this article." });
        }
      } else if (article.status !== "Published") {
        return res.status(403).json({ success: false, message: "Readers can only view published articles." });
      }
    }

    const [hydrated] = await hydrateArticles([article]);
    return res.status(200).json({ success: true, article: hydrated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch article." });
  }
};

const createArticle = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const {
      bulletin_id,
      category,
      title,
      subtitle,
      author_name,
      coauthor_name,
      designation,
      organization,
      author_email,
      linkedin_url,
      keywords,
      abstract,
      content,
      reference_list,
      supporting_notes,
      coi_details,
      declarations,
      attachments,
      submit,
      esign_password,
      signature_meaning,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Article title is required." });
    }
    if (!bulletin_id) {
      return res.status(400).json({ success: false, message: "Linked bulletin is required." });
    }

    const [bRows] = await conn.execute("SELECT id, ref_code, status FROM bulletins WHERE id = ?", [Number(bulletin_id)]);
    if (!bRows.length) {
      return res.status(404).json({ success: false, message: "Selected bulletin not found." });
    }
    if (submit && bRows[0].status !== "Open for Submissions") {
      const [openCalls] = await conn.execute(
        "SELECT id FROM calls_for_articles WHERE bulletin_id = ? AND status = 'Open' LIMIT 1",
        [Number(bulletin_id)]
      );
      if (openCalls.length === 0) {
        return res.status(400).json({
          success: false,
          message: "This bulletin is not currently Open for Submissions.",
        });
      }
    }

    const declArr = Array.isArray(declarations) ? declarations.map(Boolean) : [false, false, false, false];
    if (submit) {
      if (!abstract?.trim() || !content?.trim() || !reference_list?.trim() || !coi_details?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Abstract, article body, references, and conflict of interest details are required before submitting.",
        });
      }
      if (declArr.some((x) => !x)) {
        return res.status(400).json({
          success: false,
          message: "All four submission declarations must be confirmed before submitting.",
        });
      }
    }

    await conn.beginTransaction();

    const [cntRows] = await conn.execute("SELECT COUNT(*) AS cnt FROM articles");
    const refCode = `ART-${String(Number(cntRows[0].cnt) + 1).padStart(3, "0")}`;
    const initialStatus = submit ? "Submitted" : "Draft";
    const versionNum = submit ? 1 : 0;

    const history = [
      { message: "Draft created", by: req.user.fullName, at: new Date().toISOString() },
    ];
    if (submit) {
      history.push({ message: "Article submitted for review", by: req.user.fullName, at: new Date().toISOString() });
    }

    const [insertRes] = await conn.execute(
      `INSERT INTO articles
        (ref_code, bulletin_id, title, subtitle, category, abstract, content, keywords, reference_list,
         author_name, coauthor_name, designation, organization, author_email, linkedin_url,
         supporting_notes, coi_details, declarations_json, owner_user_id, status, current_version,
         review_checks_json, history_json, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        refCode,
        Number(bulletin_id),
        title.trim(),
        subtitle || null,
        category || "Featured Technical Article",
        abstract || null,
        content || null,
        keywords || null,
        reference_list || null,
        author_name || req.user.fullName,
        coauthor_name || null,
        designation || null,
        organization || null,
        author_email || req.user.email,
        linkedin_url || null,
        supporting_notes || null,
        coi_details || null,
        JSON.stringify(declArr),
        req.user.id,
        initialStatus,
        versionNum,
        JSON.stringify({ version: versionNum, values: [false, false, false, false, false] }),
        JSON.stringify(history),
        submit ? new Date() : null,
      ]
    );

    const articleId = insertRes.insertId;

    if (Array.isArray(attachments)) {
      for (const att of attachments) {
        if (att?.file_name && att?.file_data) {
          await conn.execute(
            `INSERT INTO attachments (entity_type, entity_id, file_name, mime_type, file_size, file_data, uploaded_by)
             VALUES ('ARTICLE', ?, ?, ?, ?, ?, ?)`,
            [articleId, att.file_name, att.mime_type || "application/octet-stream", Number(att.file_size || 0), att.file_data, req.user.id]
          );
        }
      }
    }

    let esign = null;
    if (submit) {
      esign = await performESign(conn, {
        user: req.user,
        esignPassword: esign_password,
        signatureMeaning: signature_meaning || "Author declaration & manuscript submission",
        entityType: "ARTICLE",
        entityId: articleId,
        actionCode: "ARTICLE_SUBMIT",
        fromStatus: "Draft",
        toStatus: "Submitted",
      });

      await conn.execute(
        `INSERT INTO article_versions (article_id, version_number, title, category, abstract, content, keywords, reference_list, changed_by, change_reason)
         VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, 'Initial submission')`,
        [articleId, title.trim(), category || "Featured Technical Article", abstract || null, content || null, keywords || null, reference_list || null, req.user.id]
      );

      await conn.execute(
        `INSERT INTO submissions (article_id, bulletin_id, submitted_by, submitted_by_email, status, current_stage, version_number)
         VALUES (?, ?, ?, ?, 'Submitted', 'Submitted', 1)`,
        [articleId, Number(bulletin_id), author_name || req.user.fullName, author_email || req.user.email]
      );

      await createNotification(
        {
          targetRole: "Editorial Coordinator",
          title: "New Article Submitted",
          message: `${refCode} · "${title.trim()}" submitted by ${req.user.fullName}`,
          type: "Info",
          targetType: "ARTICLE",
          targetId: articleId,
        },
        conn
      );
      await createNotification(
        {
          targetRole: "Section Editor",
          title: "Article Ready for Screening",
          message: `${refCode} · "${title.trim()}" requires editorial screening.`,
          type: "Info",
          targetType: "ARTICLE",
          targetId: articleId,
        },
        conn
      );
    }

    await conn.commit();
    const [createdRows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [articleId]);
    const [hydrated] = await hydrateArticles(createdRows);
    return res.status(201).json({
      success: true,
      message: submit ? "Article e-signed and submitted for review!" : "Draft saved to database.",
      esign,
      article: hydrated,
    });
  } catch (error) {
    await conn.rollback();
    return res.status(error.statusCode || 500).json({ success: false, message: error.message || "Failed to save article." });
  } finally {
    conn.release();
  }
};

const updateArticle = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const {
      bulletin_id,
      category,
      title,
      subtitle,
      author_name,
      coauthor_name,
      designation,
      organization,
      author_email,
      linkedin_url,
      keywords,
      abstract,
      content,
      reference_list,
      supporting_notes,
      coi_details,
      declarations,
      attachments,
      submit,
      esign_password,
      signature_meaning,
    } = req.body;

    await conn.beginTransaction();
    const [rows] = await conn.execute("SELECT * FROM articles WHERE id = ? FOR UPDATE", [id]);
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: "Article not found." });
    }
    const old = rows[0];
    if (old.owner_user_id && old.owner_user_id !== req.user.id) {
      await conn.rollback();
      return res.status(403).json({ success: false, message: "Only the article owner can edit this manuscript." });
    }
    if (!["Draft", "Revision Requested", "Deferred"].includes(old.status)) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: `Article cannot be edited while in "${old.status}" stage.` });
    }

    const declArr = Array.isArray(declarations) ? declarations.map(Boolean) : parseJson(old.declarations_json, [false, false, false, false]);
    if (submit) {
      if (!title?.trim() || !abstract?.trim() || !content?.trim() || !reference_list?.trim() || !coi_details?.trim()) {
        await conn.rollback();
        return res.status(400).json({
          success: false,
          message: "Title, abstract, article body, references, and COI details are required for submission.",
        });
      }
      if (declArr.some((x) => !x)) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Confirm all four declarations before submitting." });
      }
    }

    const isResubmit = !!old.submitted_at || old.current_version > 0;
    const nextVersion = submit ? Number(old.current_version || 0) + 1 : Number(old.current_version || 0);
    const nextStatus = submit ? (isResubmit ? "Resubmitted" : "Submitted") : old.status;
    const oldHistory = parseJson(old.history_json, []);
    const history = [
      ...oldHistory,
      {
        message: submit ? (isResubmit ? `Article resubmitted (v${nextVersion})` : "Article submitted for review") : "Draft updated",
        by: req.user.fullName,
        at: new Date().toISOString(),
      },
    ];

    const nextChecks = submit
      ? { version: nextVersion, values: [false, false, false, false, false] }
      : parseJson(old.review_checks_json, { version: nextVersion, values: [false, false, false, false, false] });

    await conn.execute(
      `UPDATE articles SET
        bulletin_id = COALESCE(?, bulletin_id),
        title = COALESCE(?, title),
        subtitle = ?,
        category = COALESCE(?, category),
        abstract = ?,
        content = ?,
        keywords = ?,
        reference_list = ?,
        author_name = COALESCE(?, author_name),
        coauthor_name = ?,
        designation = ?,
        organization = ?,
        author_email = COALESCE(?, author_email),
        linkedin_url = ?,
        supporting_notes = ?,
        coi_details = ?,
        declarations_json = ?,
        status = ?,
        current_version = ?,
        review_checks_json = ?,
        history_json = ?,
        submitted_at = COALESCE(submitted_at, ?)
       WHERE id = ?`,
      [
        bulletin_id ? Number(bulletin_id) : null,
        title?.trim() || null,
        subtitle ?? old.subtitle,
        category || null,
        abstract ?? old.abstract,
        content ?? old.content,
        keywords ?? old.keywords,
        reference_list ?? old.reference_list,
        author_name || null,
        coauthor_name ?? old.coauthor_name,
        designation ?? old.designation,
        organization ?? old.organization,
        author_email || null,
        linkedin_url ?? old.linkedin_url,
        supporting_notes ?? old.supporting_notes,
        coi_details ?? old.coi_details,
        JSON.stringify(declArr),
        nextStatus,
        nextVersion,
        JSON.stringify(nextChecks),
        JSON.stringify(history),
        submit ? new Date() : null,
        id,
      ]
    );

    if (Array.isArray(attachments) && attachments.length > 0) {
      for (const att of attachments) {
        if (att?.file_name && att?.file_data && !att.id) {
          await conn.execute(
            `INSERT INTO attachments (entity_type, entity_id, file_name, mime_type, file_size, file_data, uploaded_by)
             VALUES ('ARTICLE', ?, ?, ?, ?, ?, ?)`,
            [id, att.file_name, att.mime_type || "application/octet-stream", Number(att.file_size || 0), att.file_data, req.user.id]
          );
        }
      }
    }

    let esign = null;
    if (submit) {
      esign = await performESign(conn, {
        user: req.user,
        esignPassword: esign_password,
        signatureMeaning: signature_meaning || (isResubmit ? `Resubmitted revised version v${nextVersion}` : "Submitted manuscript for review"),
        entityType: "ARTICLE",
        entityId: id,
        actionCode: isResubmit ? "ARTICLE_RESUBMIT" : "ARTICLE_SUBMIT",
        fromStatus: old.status,
        toStatus: nextStatus,
      });

      await conn.execute(
        `INSERT INTO article_versions (article_id, version_number, title, category, abstract, content, keywords, reference_list, changed_by, change_reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          nextVersion,
          (title || old.title).trim(),
          category || old.category,
          abstract ?? old.abstract,
          content ?? old.content,
          keywords ?? old.keywords,
          reference_list ?? old.reference_list,
          req.user.id,
          isResubmit ? "Revised submission" : "Initial submission",
        ]
      );

      await createNotification(
        {
          targetRole: "Section Editor",
          title: isResubmit ? "Revised Article Resubmitted" : "Article Submitted",
          message: `${old.ref_code} · "${(title || old.title).trim()}" (v${nextVersion}) is ready for screening.`,
          type: "Info",
          targetType: "ARTICLE",
          targetId: id,
        },
        conn
      );
    }

    await conn.commit();
    const [updatedRows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    const [hydrated] = await hydrateArticles(updatedRows);
    return res.status(200).json({
      success: true,
      message: submit ? `Article v${nextVersion} e-signed and submitted!` : "Draft updated.",
      esign,
      article: hydrated,
    });
  } catch (error) {
    await conn.rollback();
    return res.status(error.statusCode || 500).json({ success: false, message: error.message || "Failed to update article." });
  } finally {
    conn.release();
  }
};

const deleteArticle = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Article not found." });
    if (rows[0].owner_user_id && rows[0].owner_user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: "You can only delete your own drafts." });
    }
    if (rows[0].status !== "Draft") {
      return res.status(400).json({ success: false, message: "Only Draft articles can be deleted." });
    }
    await pool.execute("DELETE FROM attachments WHERE entity_type = 'ARTICLE' AND entity_id = ?", [id]);
    await pool.execute("DELETE FROM articles WHERE id = ?", [id]);
    return res.status(200).json({ success: true, message: "Draft deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete article." });
  }
};

const updateChecklist = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { values, notes } = req.body;
    const [rows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Article not found." });
    const article = rows[0];
    const rule = STAGE_RULES[article.status];
    if (!rule || !req.user.hasRole(...rule.roles)) {
      return res.status(403).json({ success: false, message: "Your role cannot edit the checklist at this stage." });
    }

    const userRoles = req.user.roles?.length ? req.user.roles : [req.user.canonicalRole];
    const allowedIndexes = [...new Set(userRoles.flatMap((r) => ROLE_ALLOWED_CHECKS[r] || []))];
    const currentChecks = parseJson(article.review_checks_json, {
      version: article.current_version || 1,
      values: [false, false, false, false, false],
    });
    const nextValues = [...(currentChecks.values || [false, false, false, false, false])];
    for (const idx of allowedIndexes) {
      if (Array.isArray(values) && values[idx] !== undefined) {
        nextValues[idx] = Boolean(values[idx]);
      }
    }

    const history = [
      ...parseJson(article.history_json, []),
      { message: "Verification checklist updated", by: req.user.fullName, at: new Date().toISOString(), note: notes || "" },
    ];

    await pool.execute(
      "UPDATE articles SET review_checks_json = ?, history_json = ? WHERE id = ?",
      [JSON.stringify({ version: article.current_version || 1, values: nextValues }), JSON.stringify(history), id]
    );

    const [updatedRows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    const [hydrated] = await hydrateArticles(updatedRows);
    return res.status(200).json({ success: true, message: "Verification checklist saved.", article: hydrated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update checklist." });
  }
};

const addEditorialComment = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { section_name, quoted_text, comment_text } = req.body;
    if (!comment_text || !String(comment_text).trim()) {
      return res.status(400).json({ success: false, message: "Comment text is required." });
    }
    const [rows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Article not found." });
    const article = rows[0];

    const roleLabel = (req.user.roles?.length ? req.user.roles.join(", ") : req.user.canonicalRole || "User").slice(0, 98);
    await pool.execute(
      `INSERT INTO editorial_comments (article_id, version_number, section_name, quoted_text, comment_text, author_user_id, author_name, author_role)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, article.current_version || 1, section_name || "Main article body", quoted_text || null, comment_text.trim(), req.user.id, req.user.fullName, roleLabel]
    );

    const history = [
      ...parseJson(article.history_json, []),
      { message: `Editorial comment added (${section_name || "Body"})`, by: req.user.fullName, at: new Date().toISOString(), note: comment_text.trim() },
    ];
    await pool.execute("UPDATE articles SET history_json = ? WHERE id = ?", [JSON.stringify(history), id]);

    const [updatedRows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    const [hydrated] = await hydrateArticles(updatedRows);
    return res.status(201).json({ success: true, message: "Comment recorded.", article: hydrated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to add comment." });
  }
};

const resolveEditorialComment = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const commentId = Number(req.params.commentId);
    await pool.execute(
      "UPDATE editorial_comments SET is_resolved = 1, resolved_by = ?, resolved_at = NOW() WHERE id = ? AND article_id = ?",
      [req.user.fullName, commentId, id]
    );
    const [updatedRows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    const [hydrated] = await hydrateArticles(updatedRows);
    return res.status(200).json({ success: true, message: "Comment resolved.", article: hydrated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to resolve comment." });
  }
};

const assignReviewer = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { reviewer_id, reviewer_name } = req.body;
    const [rows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Article not found." });

    let assignedName = reviewer_name;
    let assignedUserId = reviewer_id ? Number(reviewer_id) : null;
    if (assignedUserId) {
      const [uRows] = await pool.execute("SELECT id, full_name FROM users WHERE id = ?", [assignedUserId]);
      if (uRows[0]) assignedName = uRows[0].full_name;
    }

    const history = [
      ...parseJson(rows[0].history_json, []),
      { message: `Reviewer assigned: ${assignedName}`, by: req.user.fullName, at: new Date().toISOString() },
    ];

    await pool.execute(
      "UPDATE articles SET assigned_reviewer_id = ?, assigned_reviewer_name = ?, history_json = ? WHERE id = ?",
      [assignedUserId, assignedName || null, JSON.stringify(history), id]
    );

    if (assignedUserId) {
      await createNotification({
        userId: assignedUserId,
        title: "Article Assigned for Review",
        message: `${rows[0].ref_code} · "${rows[0].title}" has been assigned to you.`,
        type: "Info",
        targetType: "ARTICLE",
        targetId: id,
      });
    }

    const [updatedRows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    const [hydrated] = await hydrateArticles(updatedRows);
    return res.status(200).json({ success: true, message: "Reviewer assigned.", article: hydrated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to assign reviewer." });
  }
};

const transitionArticle = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const { action, target_status, remarks, deferred_to_bulletin_id, esign_password, signature_meaning } = req.body;

    await conn.beginTransaction();
    const [rows] = await conn.execute("SELECT * FROM articles WHERE id = ? FOR UPDATE", [id]);
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: "Article not found." });
    }
    const article = rows[0];
    const rule = STAGE_RULES[article.status];
    if (!rule || !req.user.hasRole(...rule.roles)) {
      await conn.rollback();
      const assignedLabel = req.user.roles?.join(", ") || req.user.canonicalRole;
      return res.status(403).json({
        success: false,
        message: `Your role(s) (${assignedLabel}) cannot perform transitions at stage "${article.status}".`,
      });
    }

    const checksObj = parseJson(article.review_checks_json, {
      version: article.current_version || 1,
      values: [false, false, false, false, false],
    });
    let nextStatus = "";
    let notifyRole = "";
    let notifyOwner = false;
    let actionCode = "WORKFLOW_TRANSITION";

    if (action === "forward") {
      if (!rule.forward) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Forwarding is not available at this stage." });
      }
      if (rule.needChecks && rule.needChecks.some((idx) => !checksObj.values?.[idx])) {
        await conn.rollback();
        return res.status(400).json({
          success: false,
          message: `Complete required verification checklist item(s): ${rule.needChecks.map((i) => CHECK_LABELS[i]).join(", ")}.`,
        });
      }
      nextStatus = rule.forward;
      notifyRole = rule.toRole;
      actionCode = `FORWARD_TO_${nextStatus.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`;
    } else if (action === "revision") {
      if (!remarks?.trim()) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Revision comments are required." });
      }
      nextStatus = "Revision Requested";
      notifyOwner = true;
      actionCode = "REQUEST_REVISION";
    } else if (action === "back") {
      if (!rule.back || !remarks?.trim()) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Remarks are required to return an article to the previous stage." });
      }
      nextStatus = rule.back;
      notifyRole = rule.backRole;
      actionCode = "RETURN_PREVIOUS_STAGE";
    } else if (action === "eic_decision") {
      if (!req.user.hasRole("Editor-in-Chief") || article.status !== "Awaiting Editor-in-Chief Decision") {
        await conn.rollback();
        return res.status(403).json({ success: false, message: "Only Editor-in-Chief can make the final editorial decision." });
      }
      if (target_status === "Accepted") {
        if (!checksObj.values?.every(Boolean)) {
          await conn.rollback();
          return res.status(400).json({ success: false, message: "All 5 verification checks must be completed before acceptance." });
        }
        const [openC] = await conn.execute(
          "SELECT COUNT(*) AS cnt FROM editorial_comments WHERE article_id = ? AND is_resolved = 0",
          [id]
        );
        if (openC[0].cnt > 0) {
          await conn.rollback();
          return res.status(400).json({ success: false, message: "Resolve all open editorial comments before accepting." });
        }
        nextStatus = "Accepted";
        notifyOwner = true;
        notifyRole = "Graphics & Design Editor";
        actionCode = "EIC_ACCEPT";
      } else if (["Rejected", "Deferred", "Revision Requested", "Under Technical Review"].includes(target_status)) {
        if (!remarks?.trim()) {
          await conn.rollback();
          return res.status(400).json({ success: false, message: "Decision remarks are required." });
        }
        nextStatus = target_status;
        if (target_status === "Under Technical Review") notifyRole = "Technical Reviewer";
        else notifyOwner = true;
        actionCode = `EIC_${target_status.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`;
      } else {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Invalid Editor-in-Chief decision." });
      }
    } else {
      await conn.rollback();
      return res.status(400).json({ success: false, message: "Invalid transition action." });
    }

    const signResult = await performESign(conn, {
      user: req.user,
      esignPassword: esign_password,
      signatureMeaning: signature_meaning || `${nextStatus}`,
      entityType: "ARTICLE",
      entityId: id,
      actionCode,
      fromStatus: article.status,
      toStatus: nextStatus,
    });

    const history = [
      ...parseJson(article.history_json, []),
      {
        message: nextStatus,
        by: req.user.fullName,
        at: new Date().toISOString(),
        note: `${remarks ? remarks.trim() + " · " : ""}E-Signed (${signResult.signatureHash.slice(0, 10)}...)`,
      },
    ];

    await conn.execute(
      `UPDATE articles SET
        status = ?,
        accepted_version = IF(? = 'Accepted', current_version, accepted_version),
        deferred_to_bulletin_id = COALESCE(?, deferred_to_bulletin_id),
        assigned_reviewer_id = NULL,
        assigned_reviewer_name = NULL,
        history_json = ?
       WHERE id = ?`,
      [nextStatus, nextStatus, deferred_to_bulletin_id || null, JSON.stringify(history), id]
    );

    await conn.execute(
      `UPDATE submissions SET status = ?, current_stage = ?, reviewer_comments = COALESCE(?, reviewer_comments) WHERE article_id = ?`,
      [nextStatus, nextStatus, remarks || null, id]
    );

    if (notifyRole) {
      await createNotification(
        {
          targetRole: notifyRole,
          title: `Article Stage: ${nextStatus}`,
          message: `${article.ref_code} · "${article.title}" moved to ${nextStatus} by ${req.user.fullName}.`,
          type: "Info",
          targetType: "ARTICLE",
          targetId: id,
        },
        conn
      );
    }
    if (notifyOwner && article.owner_user_id) {
      await createNotification(
        {
          userId: article.owner_user_id,
          title: `Article Update: ${nextStatus}`,
          message: `${article.ref_code} · "${article.title}" -> ${nextStatus}${remarks ? ": " + remarks.trim() : ""}`,
          type: nextStatus === "Accepted" ? "Success" : "Warning",
          targetType: "ARTICLE",
          targetId: id,
        },
        conn
      );
    }

    await conn.commit();
    const [updatedRows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    const [hydrated] = await hydrateArticles(updatedRows);
    return res.status(200).json({
      success: true,
      message: `Article e-signed and moved to "${nextStatus}".`,
      esign: signResult,
      article: hydrated,
    });
  } catch (error) {
    await conn.rollback();
    return res.status(error.statusCode || 500).json({ success: false, message: error.message || "Workflow transition failed." });
  } finally {
    conn.release();
  }
};

const assignArticleToBulletin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { bulletin_id, section_type } = req.body;
    const [artRows] = await pool.execute("SELECT * FROM articles WHERE id = ?", [id]);
    if (!artRows.length) return res.status(404).json({ success: false, message: "Article not found." });
    const article = artRows[0];
    if (!["Accepted", "Assigned to Bulletin"].includes(article.status)) {
      return res.status(400).json({ success: false, message: "Only Accepted articles can be assigned to a bulletin." });
    }

    const [bRows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [Number(bulletin_id)]);
    if (!bRows.length) return res.status(404).json({ success: false, message: "Target bulletin not found." });
    const b = bRows[0];
    if (["Published", "Archived"].includes(b.status)) {
      return res.status(400).json({ success: false, message: "Cannot assign articles to a published or archived bulletin." });
    }

    const sections = parseJson(b.layout_json, []);
    const targetSecType = section_type || (article.category === "Member Contribution" ? "Member Contributions" : "Featured Articles");
    let targetSec = sections.find((s) => s.type === targetSecType || s.title === targetSecType);
    if (!targetSec) {
      targetSec = {
        key: targetSecType.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        type: targetSecType,
        title: targetSecType,
        template: "Long-Form Technical Article",
        heading: "lined",
        table: "banded",
        breakPage: true,
        intro: "",
        text: "",
        pageRef: "",
        items: [],
      };
      const backIdx = sections.findIndex((s) => s.type === "Back Cover");
      sections.splice(backIdx < 0 ? sections.length : backIdx, 0, targetSec);
    }

    for (const s of sections) {
      s.items = (s.items || []).filter((item) => !(item.kind === "articles" && Number(item.id) === id));
    }
    targetSec.items.push({ kind: "articles", id, ref: article.ref_code, title: article.title });

    const bHistory = [
      ...parseJson(b.history_json, []),
      { message: `Assigned ${article.ref_code} to ${targetSec.title}`, by: req.user.fullName, at: new Date().toISOString() },
    ];
    await pool.execute(
      "UPDATE bulletins SET layout_json = ?, design_confirmed = 0, history_json = ? WHERE id = ?",
      [JSON.stringify(sections), JSON.stringify(bHistory), b.id]
    );

    const aHistory = [
      ...parseJson(article.history_json, []),
      { message: `Assigned to ${b.ref_code || b.bulletin_title}`, by: req.user.fullName, at: new Date().toISOString() },
    ];
    await pool.execute("UPDATE articles SET status = 'Assigned to Bulletin', bulletin_id = ?, history_json = ? WHERE id = ?", [
      b.id,
      JSON.stringify(aHistory),
      id,
    ]);

    await pool.execute(
      `INSERT INTO bulletin_content_items (bulletin_id, article_id, section_name)
       VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE section_name = VALUES(section_name)`,
      [b.id, id, targetSec.title]
    );

    await recordAuditLog({
      user: req.user,
      actionType: "ARTICLE_ASSIGNED_BULLETIN",
      entityType: "ARTICLE",
      entityId: id,
      details: `Assigned ${article.ref_code} to ${b.ref_code} (${targetSec.title})`,
    });

    return res.status(200).json({ success: true, message: `Article assigned to ${b.ref_code || b.bulletin_title}.` });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to assign article to bulletin." });
  }
};

const downloadAttachment = async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM attachments WHERE id = ?", [req.params.attId]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Attachment not found." });
    return res.status(200).json({ success: true, attachment: rows[0] });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch attachment." });
  }
};

module.exports = {
  getAllArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  updateChecklist,
  addEditorialComment,
  resolveEditorialComment,
  assignReviewer,
  transitionArticle,
  assignArticleToBulletin,
  downloadAttachment,
};
