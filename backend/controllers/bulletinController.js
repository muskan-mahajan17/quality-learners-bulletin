const { pool } = require("../config/db");
const { performESign } = require("../utils/esign");
const { recordAuditLog, createNotification } = require("../utils/rbac");

const DEFAULT_SECTIONS = [
  { key: "cover", type: "Cover Page", title: "Cover Page", template: "Executive Cover", heading: "lined", table: "standard", breakPage: false, intro: "", text: "", pageRef: "", items: [] },
  { key: "about", type: "About This Issue", title: "About This Issue", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "toc", type: "Table of Contents", title: "Table of Contents", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "exec-summary", type: "Executive Summary", title: "1. Executive Summary", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "purpose-scope", type: "Purpose and Scope", title: "2. Purpose and Scope", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "key-themes", type: "Key Themes and Findings", title: "3. Key Themes and Findings", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "editors-note", type: "Editor's Note", title: "4. Editor's Note & Theme of the Month", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "featured", type: "Featured Articles", title: "5. Featured Technical Articles", template: "Long-Form Technical Article", heading: "lined", table: "banded", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "sunday", type: "QL Sunday Learning Journey", title: "6. QL Sunday Learning Journey — Session Summaries", template: "Session Summary", heading: "lined", table: "banded", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "global", type: "Global Regulatory Intelligence", title: "7. Global Regulatory Intelligence", template: "Regulatory Intelligence Table", heading: "lined", table: "banded", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "indian", type: "Indian Regulatory Intelligence", title: "8. Indian Regulatory Intelligence", template: "Regulatory Intelligence Table", heading: "lined", table: "banded", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "member-contrib", type: "Member Contributions", title: "9. Member Contributions", template: "Long-Form Technical Article", heading: "lined", table: "banded", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "recommendations", type: "Practical Implications and Recommendations", title: "10. Practical Implications and Recommendations", template: "Editorial Introduction", heading: "lined", table: "standard", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "appendix-a", type: "Appendix A — Case Reference Index", title: "Appendix A — Case Reference Index", template: "References Page", heading: "lined", table: "banded", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "appendix-b", type: "Appendix B — Consolidated References", title: "Appendix B — Consolidated References", template: "References Page", heading: "lined", table: "standard", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "appendix-c", type: "Appendix C — Editorial and Publication Team", title: "Appendix C — Editorial and Publication Team", template: "Editorial Team Page", heading: "lined", table: "banded", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
  { key: "back", type: "Back Cover", title: "Back Cover", template: "Back Cover", heading: "standard", table: "standard", breakPage: true, intro: "", text: "", pageRef: "", items: [] },
];

function safeJson(str, fallback) {
  if (!str) return fallback;
  if (typeof str !== "string") return str;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function hydrateBulletin(row) {
  return {
    ...row,
    sections: safeJson(row.layout_json, DEFAULT_SECTIONS),
    ack: safeJson(row.ack_json, {}),
    proof_comments: safeJson(row.proof_comments_json, []),
    history: safeJson(row.history_json, []),
  };
}

async function computeQualityChecks(bulletinRow) {
  const b = hydrateBulletin(bulletinRow);
  const items = [];
  const add = (level, key, message, section = null) =>
    items.push({ level, key, message, section });

  if (!b.bulletin_title || !b.theme || !b.chief_name || !b.planned_date) {
    add("Blocker", "metadata", "Complete bulletin title, theme, Editor-in-Chief, and planned publication date.");
  }
  if (!b.cover_message) {
    add("Warning", "cover-message", "Add a cover message or acknowledge use of the default cover line.");
  }
  const coverCount = b.sections.filter((s) => s.type === "Cover Page").length;
  if (coverCount === 0) add("Blocker", "missing-cover", "Add a Cover Page section in Bulletin Studio.");
  if (coverCount > 1) add("Blocker", "duplicate-cover", "Keep only one Cover Page section.");
  if (b.sections[0]?.type !== "Cover Page") add("Blocker", "cover-order", "Move Cover Page to the first position.");

  const hasSubstantive = b.sections.some(
    (s) =>
      !["Cover Page", "Back Cover", "Table of Contents"].includes(s.type) &&
      ((s.items && s.items.length > 0) || (s.text && s.text.trim() && s.text.trim() !== "—") || (s.intro && s.intro.trim()))
  );
  if (!hasSubstantive) {
    add("Blocker", "no-content", "Add at least one substantive editorial section or linked record in Studio.");
  }

  for (const sec of b.sections) {
    if (!sec.title || !sec.title.trim()) {
      add("Blocker", `sec-title-${sec.key}`, "A section is missing its title.");
    }
    if (
      ![
        "Cover Page",
        "About This Issue",
        "Back Cover",
        "Table of Contents",
        "Appendix A — Case Reference Index",
        "Appendix C — Editorial and Publication Team",
      ].includes(sec.type) &&
      (!sec.items || sec.items.length === 0) &&
      (!sec.text || !sec.text.trim() || sec.text.trim() === "—") &&
      (!sec.intro || !sec.intro.trim())
    ) {
      add("Warning", `empty-${sec.key}`, `${sec.title} has no content. Add content or remove the section.`, sec.title);
    }

    for (const item of sec.items || []) {
      if (item.kind === "articles") {
        const [artRows] = await pool.execute("SELECT id, ref_code, status, accepted_version FROM articles WHERE id = ?", [item.id]);
        const art = artRows[0];
        if (!art || !["Accepted", "Assigned to Bulletin", "Published"].includes(art.status)) {
          add("Blocker", `art-${item.id}`, `${item.ref || "Article"} requires Editor-in-Chief acceptance before publication.`);
        }
        const [openComments] = await pool.execute(
          "SELECT COUNT(*) AS cnt FROM editorial_comments WHERE article_id = ? AND is_resolved = 0",
          [item.id]
        );
        if (openComments[0].cnt > 0) {
          add("Blocker", `art-comments-${item.id}`, `${item.ref || "Article"} has unresolved editorial comments.`);
        }
      }
      if (item.kind === "global" || item.kind === "indian") {
        const [regRows] = await pool.execute("SELECT id, ref_code, is_verified, status FROM regulatory_updates WHERE id = ?", [item.id]);
        const reg = regRows[0];
        if (!reg || !reg.is_verified || reg.status !== "Approved") {
          add("Blocker", `reg-${item.id}`, `${item.ref || "Regulatory item"} must be verified by Fact Checker and approved by Section Editor/EIC.`);
        }
      }
      if (item.kind === "sessions") {
        const [sessRows] = await pool.execute("SELECT id, ref_code, status FROM learning_journey WHERE id = ?", [item.id]);
        if (!sessRows[0] || sessRows[0].status !== "Reviewed") {
          add("Blocker", `sess-${item.id}`, `${item.ref || "Session"} must be marked Reviewed by Section Editor.`);
        }
      }
    }
  }

  if (!b.design_confirmed) {
    add("Blocker", "design-confirm", "Confirm design review after inspecting the live A4 proof.");
  }
  if ((b.proof_comments || []).some((c) => !c.resolved)) {
    add("Blocker", "proof-comments", "Resolve all open proof review comments before approval.");
  }

  const [ackRows] = await pool.execute(
    "SELECT check_key, is_acknowledged, acknowledged_by, justification FROM proofreading_records WHERE bulletin_id = ?",
    [b.id]
  );
  const ackMap = {};
  for (const r of ackRows) {
    if (r.is_acknowledged) {
      ackMap[r.check_key] = { by: r.acknowledged_by, note: r.justification };
    }
  }

  const enriched = items.map((it) => ({
    ...it,
    acknowledged: !!ackMap[it.key],
    acknowledgment: ackMap[it.key] || null,
  }));

  const blockers = enriched.filter((x) => x.level === "Blocker");
  const warnings = enriched.filter((x) => x.level === "Warning");
  const unackWarnings = warnings.filter((w) => !w.acknowledged);
  const score = Math.max(0, 100 - blockers.length * 14 - unackWarnings.length * 4);

  return {
    items: enriched,
    blockers,
    warnings,
    unacknowledgedWarnings: unackWarnings,
    score,
  };
}

const getAllBulletins = async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM bulletins ORDER BY COALESCE(issue_number, id) DESC, id DESC");
    return res.status(200).json({
      success: true,
      bulletins: rows.map(hydrateBulletin),
    });
  } catch (error) {
    console.error("Get bulletins error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch bulletins." });
  }
};

const getBulletinById = async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Bulletin not found." });
    return res.status(200).json({ success: true, bulletin: hydrateBulletin(rows[0]) });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch bulletin." });
  }
};

const createBulletin = async (req, res) => {
  try {
    const {
      ref_code,
      issue_number,
      bulletin_title,
      theme,
      pub_month,
      pub_year,
      planned_date,
      submission_deadline,
      review_deadline,
      chief_name,
      editorial_team,
      cover_message,
      editorial_theme,
      description,
      revision_code,
      readership,
      editorial_method,
      disclaimer,
    } = req.body;

    if (!bulletin_title || !theme || !planned_date || !submission_deadline || !review_deadline) {
      return res.status(400).json({
        success: false,
        message: "Bulletin title, theme, submission deadline, review deadline, and planned publication date are required.",
      });
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const MONTH_NAMES = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    const currentYear = now.getFullYear();
    const currentMonthIdx = now.getMonth();
    const resolvedYear = Number(pub_year) || currentYear;
    const resolvedMonth = pub_month || MONTH_NAMES[currentMonthIdx];
    const resolvedMonthIdx = MONTH_NAMES.indexOf(resolvedMonth);
    if (
      resolvedYear < currentYear ||
      resolvedMonthIdx === -1 ||
      (resolvedYear === currentYear && resolvedMonthIdx < currentMonthIdx)
    ) {
      return res.status(400).json({
        success: false,
        message: "Publication month and year cannot be in the past. Please select the current or a future month/year.",
      });
    }

    const subStr = String(submission_deadline).slice(0, 10);
    const revStr = String(review_deadline).slice(0, 10);
    const planStr = String(planned_date).slice(0, 10);
    if (subStr < todayStr || revStr < todayStr || planStr < todayStr) {
      return res.status(400).json({
        success: false,
        message: "Past dates are not allowed. Submission deadline, review deadline, and planned publication date must be today or a future date.",
      });
    }

    if (subStr > revStr || revStr > planStr) {
      return res.status(400).json({
        success: false,
        message: "Dates must be chronological: Submission deadline <= Review deadline <= Planned publication.",
      });
    }

    const [settingRows] = await pool.execute(
      "SELECT setting_value FROM system_settings WHERE setting_key = 'bulletin_prefix'"
    );
    const prefix = settingRows[0]?.setting_value || "BLQ";

    const [maxRows] = await pool.execute("SELECT COALESCE(MAX(issue_number), 0) AS maxNum FROM bulletins");
    const nextNum = Number(issue_number) || Number(maxRows[0].maxNum) + 1;
    const resolvedRef = ref_code?.trim() || `${prefix}-${String(nextNum).padStart(3, "0")}`;

    const history = [
      {
        message: "Bulletin created",
        by: req.user.fullName,
        at: new Date().toISOString(),
      },
    ];

    const [result] = await pool.execute(
      `INSERT INTO bulletins
        (ref_code, issue_number, bulletin_title, edition_name, theme, pub_month, pub_year, planned_date, submission_deadline, review_deadline, chief_name, editorial_team, cover_message, editorial_theme, description, revision_code, readership, editorial_method, disclaimer, status, created_by, layout_json, layout_stage, history_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Draft', ?, ?, 'Under Assembly', ?)`,
      [
        resolvedRef,
        nextNum,
        bulletin_title.trim(),
        `Issue ${nextNum}`,
        theme.trim(),
        pub_month || "December",
        Number(pub_year) || new Date().getFullYear(),
        planned_date,
        submission_deadline,
        review_deadline,
        chief_name || "Udaykumar K Rakibe",
        editorial_team || null,
        cover_message ? String(cover_message).trim() : null,
        editorial_theme || null,
        description || null,
        revision_code ? String(revision_code).trim() : "R01",
        readership ? String(readership).trim() : null,
        editorial_method ? String(editorial_method).trim() : "Learn • Un-Learn • Re-Learn™",
        disclaimer ? String(disclaimer).trim() : null,
        req.user.id,
        JSON.stringify(DEFAULT_SECTIONS),
        JSON.stringify(history),
      ]
    );

    await recordAuditLog({
      user: req.user,
      actionType: "BULLETIN_CREATED",
      entityType: "BULLETIN",
      entityId: result.insertId,
      details: `Created ${resolvedRef}: ${bulletin_title}`,
    });

    const [created] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [result.insertId]);
    return res.status(201).json({
      success: true,
      message: "Bulletin created successfully.",
      bulletin: hydrateBulletin(created[0]),
    });
  } catch (error) {
    console.error("Create bulletin error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to create bulletin." });
  }
};

const updateBulletin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [existingRows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    if (!existingRows.length) return res.status(404).json({ success: false, message: "Bulletin not found." });
    const existing = hydrateBulletin(existingRows[0]);
    if (["Published", "Archived"].includes(existing.status)) {
      return res.status(400).json({ success: false, message: "Published or archived bulletins cannot be edited directly." });
    }

    const {
      bulletin_title,
      theme,
      pub_month,
      pub_year,
      planned_date,
      submission_deadline,
      review_deadline,
      chief_name,
      editorial_team,
      cover_message,
      editorial_theme,
      description,
      revision_code,
      readership,
      editorial_method,
      disclaimer,
    } = req.body;

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const MONTH_NAMES = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    const currentYear = now.getFullYear();
    const currentMonthIdx = now.getMonth();
    const nextYear = pub_year ? Number(pub_year) : Number(existing.pub_year || currentYear);
    const nextMonth = pub_month || existing.pub_month || MONTH_NAMES[currentMonthIdx];
    const nextMonthIdx = MONTH_NAMES.indexOf(nextMonth);
    const periodChanged =
      (pub_year && Number(pub_year) !== Number(existing.pub_year)) ||
      (pub_month && pub_month !== existing.pub_month);
    if (
      periodChanged &&
      (nextYear < currentYear || nextMonthIdx === -1 || (nextYear === currentYear && nextMonthIdx < currentMonthIdx))
    ) {
      return res.status(400).json({
        success: false,
        message: "Publication month and year cannot be in the past. Please select the current or a future month/year.",
      });
    }

    const fmtDate = (d) => (d ? String(d).slice(0, 10) : "");
    const nextSub = submission_deadline ? fmtDate(submission_deadline) : fmtDate(existing.submission_deadline);
    const nextRev = review_deadline ? fmtDate(review_deadline) : fmtDate(existing.review_deadline);
    const nextPlan = planned_date ? fmtDate(planned_date) : fmtDate(existing.planned_date);

    if (
      (submission_deadline && nextSub !== fmtDate(existing.submission_deadline) && nextSub < todayStr) ||
      (review_deadline && nextRev !== fmtDate(existing.review_deadline) && nextRev < todayStr) ||
      (planned_date && nextPlan !== fmtDate(existing.planned_date) && nextPlan < todayStr)
    ) {
      return res.status(400).json({
        success: false,
        message: "Past dates are not allowed. Updated dates must be today or a future date.",
      });
    }

    if (nextSub && nextRev && nextPlan && (nextSub > nextRev || nextRev > nextPlan)) {
      return res.status(400).json({
        success: false,
        message: "Dates must be chronological: Submission deadline <= Review deadline <= Planned publication.",
      });
    }

    const history = [...existing.history, { message: "Bulletin details updated", by: req.user.fullName, at: new Date().toISOString() }];

    await pool.execute(
      `UPDATE bulletins SET
        bulletin_title = COALESCE(?, bulletin_title),
        theme = COALESCE(?, theme),
        pub_month = COALESCE(?, pub_month),
        pub_year = COALESCE(?, pub_year),
        planned_date = COALESCE(?, planned_date),
        submission_deadline = COALESCE(?, submission_deadline),
        review_deadline = COALESCE(?, review_deadline),
        chief_name = COALESCE(?, chief_name),
        editorial_team = ?,
        cover_message = ?,
        editorial_theme = ?,
        description = ?,
        revision_code = ?,
        readership = ?,
        editorial_method = ?,
        disclaimer = ?,
        design_confirmed = 0,
        history_json = ?
       WHERE id = ?`,
      [
        bulletin_title || null,
        theme || null,
        pub_month || null,
        pub_year ? Number(pub_year) : null,
        planned_date || null,
        submission_deadline || null,
        review_deadline || null,
        chief_name || null,
        editorial_team ?? existing.editorial_team,
        cover_message ?? existing.cover_message,
        editorial_theme ?? existing.editorial_theme,
        description ?? existing.description,
        revision_code ?? existing.revision_code,
        readership ?? existing.readership,
        editorial_method ?? existing.editorial_method,
        disclaimer ?? existing.disclaimer,
        JSON.stringify(history),
        id,
      ]
    );

    const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    return res.status(200).json({
      success: true,
      message: "Bulletin updated successfully.",
      bulletin: hydrateBulletin(updated[0]),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update bulletin." });
  }
};

const duplicateBulletin = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Source bulletin not found." });
    const src = hydrateBulletin(rows[0]);

    const [settingRows] = await pool.execute("SELECT setting_value FROM system_settings WHERE setting_key = 'bulletin_prefix'");
    const prefix = settingRows[0]?.setting_value || "BLQ";
    const [maxRows] = await pool.execute("SELECT COALESCE(MAX(issue_number), 0) AS maxNum FROM bulletins");
    const nextNum = Number(maxRows[0].maxNum) + 1;
    const refCode = `${prefix}-${String(nextNum).padStart(3, "0")}`;

    const freshSections = src.sections.map((s) => ({ ...s, items: [] }));
    const history = [{ message: `Duplicated from ${src.ref_code || src.bulletin_title}`, by: req.user.fullName, at: new Date().toISOString() }];

    const [resInsert] = await pool.execute(
      `INSERT INTO bulletins
        (ref_code, issue_number, bulletin_title, edition_name, theme, pub_month, pub_year, planned_date, submission_deadline, review_deadline, chief_name, editorial_team, cover_message, editorial_theme, description, status, created_by, layout_json, layout_stage, history_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Draft', ?, ?, 'Under Assembly', ?)`,
      [
        refCode,
        nextNum,
        `${src.bulletin_title} (Issue ${nextNum})`,
        `Issue ${nextNum}`,
        src.theme || "Quality Management",
        src.pub_month || "December",
        (src.pub_year || 2026),
        src.planned_date || null,
        src.submission_deadline || null,
        src.review_deadline || null,
        src.chief_name || "Udaykumar K Rakibe",
        src.editorial_team || null,
        src.cover_message || null,
        src.editorial_theme || null,
        src.description || null,
        req.user.id,
        JSON.stringify(freshSections),
        JSON.stringify(history),
      ]
    );

    const [created] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [resInsert.insertId]);
    return res.status(201).json({
      success: true,
      message: `Bulletin duplicated as ${refCode}.`,
      bulletin: hydrateBulletin(created[0]),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to duplicate bulletin." });
  }
};

const updateBulletinStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const allowedTransitions = {
      Draft: ["Open for Submissions"],
      "Open for Submissions": ["Submissions Closed"],
      "Submissions Closed": ["Open for Submissions", "Content Under Review"],
      "Content Under Review": ["Under Assembly"],
      Published: ["Archived", "Under Assembly"],
      Archived: ["Under Assembly"],
    };

    const [rows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Bulletin not found." });
    const current = hydrateBulletin(rows[0]);

    if (!allowedTransitions[current.status]?.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot move bulletin from "${current.status}" to "${status}".`,
      });
    }

    const history = [...current.history, { message: `Status changed to ${status}`, by: req.user.fullName, at: new Date().toISOString() }];
    await pool.execute(
      `UPDATE bulletins SET status = ?, layout_stage = IF(? = 'Under Assembly', 'Under Assembly', layout_stage), history_json = ? WHERE id = ?`,
      [status, status, JSON.stringify(history), id]
    );

    if (status === "Open for Submissions") {
      await createNotification({
        targetRole: "Contributor / Author",
        title: "Bulletin Open for Submissions",
        message: `${current.ref_code || current.bulletin_title} (${current.theme}) is now open for article submissions.`,
        type: "Info",
        targetType: "BULLETIN",
        targetId: id,
      });
    }

    await recordAuditLog({
      user: req.user,
      actionType: "BULLETIN_STATUS_UPDATED",
      entityType: "BULLETIN",
      entityId: id,
      details: `${current.status} -> ${status}`,
    });

    const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    return res.status(200).json({
      success: true,
      message: `Bulletin status updated to ${status}.`,
      bulletin: hydrateBulletin(updated[0]),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update bulletin status." });
  }
};

const saveBulletinLayout = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { sections } = req.body;
    if (!Array.isArray(sections)) {
      return res.status(400).json({ success: false, message: "Sections array is required." });
    }

    const [rows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Bulletin not found." });
    const b = hydrateBulletin(rows[0]);
    if (["Published", "Archived"].includes(b.status)) {
      return res.status(400).json({ success: false, message: "Published or archived layouts are locked." });
    }

    const history = [...b.history, { message: "Studio layout updated", by: req.user.fullName, at: new Date().toISOString() }];
    const nextStage = ["Submitted for Review", "Resubmitted", "Review in Progress", "Approved for Publishing"].includes(b.layout_stage)
      ? "Corrections Required"
      : b.layout_stage || "Under Assembly";

    await pool.execute(
      `UPDATE bulletins SET layout_json = ?, layout_stage = ?, design_confirmed = 0, history_json = ? WHERE id = ?`,
      [JSON.stringify(sections), nextStage, JSON.stringify(history), id]
    );

    // Sync article placements in bulletin_content_items
    await pool.execute("DELETE FROM bulletin_content_items WHERE bulletin_id = ?", [id]);
    let order = 1;
    for (const sec of sections) {
      for (const item of sec.items || []) {
        if (item.kind === "articles" && item.id) {
          await pool.execute(
            `INSERT IGNORE INTO bulletin_content_items (bulletin_id, article_id, display_order, section_name)
             VALUES (?, ?, ?, ?)`,
            [id, item.id, order++, sec.title]
          );
          await pool.execute(
            `UPDATE articles SET status = 'Assigned to Bulletin' WHERE id = ? AND status = 'Accepted'`,
            [item.id]
          );
        }
      }
    }

    const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    return res.status(200).json({
      success: true,
      message: "Bulletin layout saved to database.",
      bulletin: hydrateBulletin(updated[0]),
    });
  } catch (error) {
    console.error("Save layout error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to save bulletin layout." });
  }
};

const confirmDesignReview = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const { esign_password, signature_meaning } = req.body;

    await conn.beginTransaction();
    const [rows] = await conn.execute("SELECT * FROM bulletins WHERE id = ? FOR UPDATE", [id]);
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: "Bulletin not found." });
    }
    const b = hydrateBulletin(rows[0]);

    const signResult = await performESign(conn, {
      user: req.user,
      esignPassword: esign_password,
      signatureMeaning: signature_meaning || "Design layout & A4 proof verified",
      entityType: "BULLETIN",
      entityId: id,
      actionCode: "DESIGN_REVIEW_CONFIRM",
      fromStatus: b.layout_stage,
      toStatus: "Design Confirmed",
    });

    const history = [
      ...b.history,
      {
        message: "Design review confirmed & e-signed",
        by: req.user.fullName,
        at: new Date().toISOString(),
        note: `Hash: ${signResult.signatureHash.slice(0, 12)}...`,
      },
    ];

    await conn.execute(
      `UPDATE bulletins SET design_confirmed = 1, history_json = ? WHERE id = ?`,
      [JSON.stringify(history), id]
    );

    await conn.commit();
    const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    return res.status(200).json({
      success: true,
      message: "Design review confirmed and e-signed.",
      esign: signResult,
      bulletin: hydrateBulletin(updated[0]),
    });
  } catch (error) {
    await conn.rollback();
    return res.status(error.statusCode || 500).json({ success: false, message: error.message || "Failed to confirm design review." });
  } finally {
    conn.release();
  }
};

const submitProofForReview = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const { esign_password, signature_meaning } = req.body;

    await conn.beginTransaction();
    const [rows] = await conn.execute("SELECT * FROM bulletins WHERE id = ? FOR UPDATE", [id]);
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: "Bulletin not found." });
    }
    const b = hydrateBulletin(rows[0]);
    const q = await computeQualityChecks(rows[0]);
    const nonCommentBlockers = q.blockers.filter((x) => x.key !== "proof-comments");
    if (nonCommentBlockers.length > 0) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: `${nonCommentBlockers.length} publication blocker(s) remain: ${nonCommentBlockers[0].message}`,
      });
    }

    const nextVersion = Number(b.proof_version || 0) + 1;
    const nextStage = nextVersion > 1 ? "Resubmitted" : "Submitted for Review";

    const signResult = await performESign(conn, {
      user: req.user,
      esignPassword: esign_password,
      signatureMeaning: signature_meaning || `Submitted bulletin proof v${nextVersion} for final review`,
      entityType: "BULLETIN",
      entityId: id,
      actionCode: "SUBMIT_BULLETIN_PROOF",
      fromStatus: b.layout_stage,
      toStatus: nextStage,
    });

    await conn.execute(
      `INSERT INTO bulletin_proofs (bulletin_id, proof_version, status, comments, uploaded_by)
       VALUES (?, ?, ?, ?, ?)`,
      [id, nextVersion, nextStage, `Snapshot version ${nextVersion}`, req.user.id]
    );

    const history = [
      ...b.history,
      {
        message: `${nextStage} (Proof v${nextVersion})`,
        by: req.user.fullName,
        at: new Date().toISOString(),
        note: `E-Signed · Hash: ${signResult.signatureHash.slice(0, 12)}...`,
      },
    ];

    await conn.execute(
      `UPDATE bulletins SET proof_version = ?, layout_stage = ?, status = 'Under Final Review', history_json = ? WHERE id = ?`,
      [nextVersion, nextStage, JSON.stringify(history), id]
    );

    await createNotification(
      {
        targetRole: "Final Publication Approver",
        title: "Bulletin Proof Ready for Final Review",
        message: `${b.ref_code || b.bulletin_title} Proof v${nextVersion} has been submitted by ${req.user.fullName}.`,
        type: "Info",
        targetType: "BULLETIN",
        targetId: id,
      },
      conn
    );

    await conn.commit();
    const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    return res.status(200).json({
      success: true,
      message: `Proof v${nextVersion} e-signed and submitted for Final Approval.`,
      esign: signResult,
      bulletin: hydrateBulletin(updated[0]),
    });
  } catch (error) {
    await conn.rollback();
    return res.status(error.statusCode || 500).json({ success: false, message: error.message || "Failed to submit proof." });
  } finally {
    conn.release();
  }
};

const getQualityChecks = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Bulletin not found." });
    const q = await computeQualityChecks(rows[0]);
    return res.status(200).json({ success: true, quality: q });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to run quality checks." });
  }
};

const acknowledgeWarning = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { check_key, message, justification } = req.body;
    if (!check_key || !justification || !String(justification).trim()) {
      return res.status(400).json({ success: false, message: "Check key and justification are required." });
    }
    await pool.execute(
      `INSERT INTO proofreading_records (bulletin_id, check_key, check_level, message, is_acknowledged, acknowledged_by, justification)
       VALUES (?, ?, 'Warning', ?, 1, ?, ?)
       ON DUPLICATE KEY UPDATE is_acknowledged = 1, acknowledged_by = VALUES(acknowledged_by), justification = VALUES(justification)`,
      [id, check_key, message || check_key, req.user.fullName, String(justification).trim()]
    );
    return res.status(200).json({ success: true, message: "Warning acknowledged." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to acknowledge warning." });
  }
};

const addProofComment = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { section, note } = req.body;
    if (!note || !String(note).trim()) {
      return res.status(400).json({ success: false, message: "Comment note is required." });
    }
    const [rows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Bulletin not found." });
    const b = hydrateBulletin(rows[0]);

    const comments = [
      ...b.proof_comments,
      {
        id: Date.now().toString(),
        version: b.proof_version || 1,
        section: section || "Complete proof",
        note: String(note).trim(),
        by: req.user.fullName,
        at: new Date().toISOString(),
        resolved: false,
      },
    ];
    await pool.execute("UPDATE bulletins SET proof_comments_json = ? WHERE id = ?", [JSON.stringify(comments), id]);
    const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    return res.status(200).json({ success: true, message: "Proof comment added.", bulletin: hydrateBulletin(updated[0]) });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to add proof comment." });
  }
};

const resolveProofComment = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const commentId = req.params.commentId;
    const [rows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Bulletin not found." });
    const b = hydrateBulletin(rows[0]);

    const comments = b.proof_comments.map((c) =>
      String(c.id) === String(commentId)
        ? { ...c, resolved: true, resolvedBy: req.user.fullName, resolvedAt: new Date().toISOString() }
        : c
    );
    await pool.execute("UPDATE bulletins SET proof_comments_json = ? WHERE id = ?", [JSON.stringify(comments), id]);
    const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
    return res.status(200).json({ success: true, message: "Proof comment resolved.", bulletin: hydrateBulletin(updated[0]) });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to resolve proof comment." });
  }
};

const finalBulletinDecision = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const { action, remarks, esign_password, signature_meaning } = req.body;

    await conn.beginTransaction();
    const [rows] = await conn.execute("SELECT * FROM bulletins WHERE id = ? FOR UPDATE", [id]);
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: "Bulletin not found." });
    }
    const b = hydrateBulletin(rows[0]);

    if (action === "start_review") {
      if (!["Submitted for Review", "Resubmitted"].includes(b.layout_stage)) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Proof must be submitted for review first." });
      }
      const history = [...b.history, { message: "Final issue review started", by: req.user.fullName, at: new Date().toISOString() }];
      await conn.execute("UPDATE bulletins SET layout_stage = 'Review in Progress', history_json = ? WHERE id = ?", [JSON.stringify(history), id]);
      await conn.commit();
      const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
      return res.status(200).json({ success: true, message: "Issue review is now in progress.", bulletin: hydrateBulletin(updated[0]) });
    }

    if (action === "request_corrections") {
      if (!remarks || !String(remarks).trim()) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Correction remarks are required." });
      }
      const signResult = await performESign(conn, {
        user: req.user,
        esignPassword: esign_password,
        signatureMeaning: signature_meaning || "Corrections requested on bulletin proof",
        entityType: "BULLETIN",
        entityId: id,
        actionCode: "FINAL_REQUEST_CORRECTIONS",
        fromStatus: b.layout_stage,
        toStatus: "Corrections Required",
      });
      const history = [
        ...b.history,
        { message: "Corrections requested", by: req.user.fullName, at: new Date().toISOString(), note: String(remarks).trim() },
      ];
      await conn.execute(
        "UPDATE bulletins SET layout_stage = 'Corrections Required', status = 'Under Assembly', design_confirmed = 0, history_json = ? WHERE id = ?",
        [JSON.stringify(history), id]
      );
      await createNotification(
        {
          targetRole: "Graphics & Design Editor",
          title: "Bulletin Corrections Requested",
          message: `${b.ref_code || b.bulletin_title}: ${String(remarks).trim()}`,
          type: "Warning",
          targetType: "BULLETIN",
          targetId: id,
        },
        conn
      );
      await conn.commit();
      const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
      return res.status(200).json({ success: true, message: "Corrections requested and e-signed.", esign: signResult, bulletin: hydrateBulletin(updated[0]) });
    }

    if (action === "approve") {
      if (b.layout_stage !== "Review in Progress") {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Start issue review before approving for publishing." });
      }
      if (!remarks || !String(remarks).trim()) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Approval remarks are required." });
      }
      const q = await computeQualityChecks(rows[0]);
      if (q.blockers.length > 0 || q.unacknowledgedWarnings.length > 0) {
        await conn.rollback();
        return res.status(400).json({
          success: false,
          message: `Cannot approve: ${q.blockers.length} blocker(s) and ${q.unacknowledgedWarnings.length} unacknowledged warning(s) remain.`,
        });
      }

      const signResult = await performESign(conn, {
        user: req.user,
        esignPassword: esign_password,
        signatureMeaning: signature_meaning || `Approved bulletin proof v${b.proof_version} for publishing`,
        entityType: "BULLETIN",
        entityId: id,
        actionCode: "FINAL_APPROVE_BULLETIN",
        fromStatus: b.layout_stage,
        toStatus: "Approved for Publishing",
      });

      await conn.execute(
        `INSERT INTO final_bulletin_approvals (bulletin_id, proof_version, approver_user_id, approver_name, decision, remarks, signature_hash, audit_id)
         VALUES (?, ?, ?, ?, 'Approved', ?, ?, ?)`,
        [id, b.proof_version || 1, req.user.id, req.user.fullName, String(remarks).trim(), signResult.signatureHash, signResult.auditId]
      );

      const history = [
        ...b.history,
        { message: `Approved for publishing (v${b.proof_version || 1})`, by: req.user.fullName, at: new Date().toISOString(), note: String(remarks).trim() },
      ];
      await conn.execute(
        "UPDATE bulletins SET layout_stage = 'Approved for Publishing', status = 'Approved', history_json = ? WHERE id = ?",
        [JSON.stringify(history), id]
      );

      await conn.commit();
      const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
      return res.status(200).json({ success: true, message: "Bulletin approved for publishing and e-signed.", esign: signResult, bulletin: hydrateBulletin(updated[0]) });
    }

    if (action === "publish") {
      if (b.layout_stage !== "Approved for Publishing") {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Bulletin must be approved for publishing first." });
      }
      const q = await computeQualityChecks(rows[0]);
      if (q.blockers.length > 0 || q.unacknowledgedWarnings.length > 0) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: "Quality checks must remain clear before publishing." });
      }

      const signResult = await performESign(conn, {
        user: req.user,
        esignPassword: esign_password,
        signatureMeaning: signature_meaning || `Published immutable edition of ${b.ref_code || b.bulletin_title}`,
        entityType: "BULLETIN",
        entityId: id,
        actionCode: "PUBLISH_EDITION",
        fromStatus: b.layout_stage,
        toStatus: "Published",
      });

      // Build immutable snapshot including full content of placed records
      const snapshotSections = [];
      for (const sec of b.sections) {
        const resolvedItems = [];
        for (const item of sec.items || []) {
          if (item.kind === "articles") {
            const [artRows] = await conn.execute("SELECT * FROM articles WHERE id = ?", [item.id]);
            if (artRows[0]) {
              resolvedItems.push({ kind: "articles", record: artRows[0] });
              await conn.execute("UPDATE articles SET status = 'Published' WHERE id = ?", [item.id]);
            }
          } else if (item.kind === "sessions") {
            const [sessRows] = await conn.execute("SELECT * FROM learning_journey WHERE id = ?", [item.id]);
            if (sessRows[0]) resolvedItems.push({ kind: "sessions", record: sessRows[0] });
          } else if (item.kind === "global" || item.kind === "indian") {
            const [regRows] = await conn.execute("SELECT * FROM regulatory_updates WHERE id = ?", [item.id]);
            if (regRows[0]) resolvedItems.push({ kind: item.kind, record: regRows[0] });
          } else if (item.kind === "content") {
            const [cntRows] = await conn.execute("SELECT * FROM content_library WHERE id = ?", [item.id]);
            if (cntRows[0]) resolvedItems.push({ kind: "content", record: cntRows[0] });
          }
        }
        snapshotSections.push({ ...sec, resolvedItems });
      }

      const [dirRows] = await conn.execute(
        "SELECT * FROM contributors_directory WHERE status = 'Active' ORDER BY id ASC"
      );

      const editionNum = b.proof_version || b.issue_number || 1;
      const snapshot = {
        issue: {
          id: b.id,
          ref_code: b.ref_code,
          issue_number: b.issue_number,
          revision_code: b.revision_code || "R01",
          bulletin_title: b.bulletin_title,
          theme: b.theme,
          pub_month: b.pub_month,
          pub_year: b.pub_year,
          planned_date: b.planned_date,
          chief_name: b.chief_name,
          editorial_team: b.editorial_team,
          cover_message: b.cover_message,
          editorial_theme: b.editorial_theme,
          description: b.description,
          readership: b.readership,
          editorial_method: b.editorial_method || "Learn • Un-Learn • Re-Learn™",
          disclaimer: b.disclaimer,
        },
        directoryMembers: dirRows,
        version: editionNum,
        published_by: req.user.fullName,
        published_at: new Date().toISOString(),
        signature_hash: signResult.signatureHash,
        sections: snapshotSections,
      };

      await conn.execute(
        `INSERT INTO published_editions (bulletin_id, edition_number, bulletin_title, theme, pub_month, pub_year, published_by, published_by_name, publication_date, status, snapshot_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), 'Published', ?)
         ON DUPLICATE KEY UPDATE snapshot_json = VALUES(snapshot_json), publication_date = NOW(), published_by_name = VALUES(published_by_name)`,
        [
          id,
          editionNum,
          b.bulletin_title,
          b.theme,
          b.pub_month,
          b.pub_year,
          req.user.id,
          req.user.fullName,
          JSON.stringify(snapshot),
        ]
      );

      const history = [
        ...b.history,
        { message: `Published immutable edition v${editionNum}`, by: req.user.fullName, at: new Date().toISOString(), note: remarks || "" },
      ];
      await conn.execute(
        "UPDATE bulletins SET layout_stage = 'Published', status = 'Published', history_json = ? WHERE id = ?",
        [JSON.stringify(history), id]
      );

      await createNotification(
        {
          targetRole: "Reader",
          title: "New Bulletin Edition Published",
          message: `${b.ref_code || b.bulletin_title} (${b.theme}) is now available in Published Editions.`,
          type: "Success",
          targetType: "PUBLISHED_EDITION",
          targetId: id,
        },
        conn
      );

      await conn.commit();
      const [updated] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [id]);
      return res.status(200).json({
        success: true,
        message: "Edition published and archived permanently!",
        esign: signResult,
        bulletin: hydrateBulletin(updated[0]),
      });
    }

    await conn.rollback();
    return res.status(400).json({ success: false, message: "Unknown final approval action." });
  } catch (error) {
    await conn.rollback();
    return res.status(error.statusCode || 500).json({ success: false, message: error.message || "Failed to process final decision." });
  } finally {
    conn.release();
  }
};

module.exports = {
  getAllBulletins,
  getBulletinById,
  createBulletin,
  updateBulletin,
  duplicateBulletin,
  updateBulletinStatus,
  saveBulletinLayout,
  confirmDesignReview,
  submitProofForReview,
  getQualityChecks,
  acknowledgeWarning,
  addProofComment,
  resolveProofComment,
  finalBulletinDecision,
};
