const { pool } = require("../config/db");
const { performESign } = require("../utils/esign");
const { recordAuditLog } = require("../utils/rbac");

function safeJson(v, fb) {
  if (!v) return fb;
  if (typeof v !== "string") return v;
  try {
    return JSON.parse(v);
  } catch {
    return fb;
  }
}

// ---------- CONTENT LIBRARY ----------
const getContentLibrary = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, b.ref_code AS bulletin_ref
       FROM content_library c
       LEFT JOIN bulletins b ON b.id = c.bulletin_id
       ORDER BY c.id DESC`
    );
    return res.status(200).json({
      success: true,
      records: rows.map((r) => ({ ...r, history: safeJson(r.history_json, []) })),
    });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to load content library." });
  }
};

const createContentRecord = async (req, res) => {
  try {
    const { bulletin_id, content_type, title, owner_name, source_info, body } = req.body;
    if (!content_type || !String(title || "").trim() || !String(source_info || "").trim() || !String(body || "").trim()) {
      return res.status(400).json({
        success: false,
        message: "Content type, title, source/reference information, and body are required.",
      });
    }
    const [cnt] = await pool.execute("SELECT COUNT(*) AS c FROM content_library");
    const refCode = `CNT-${String(Number(cnt[0].c) + 1).padStart(3, "0")}`;
    const history = [{ message: "Content record created", by: req.user.fullName, at: new Date().toISOString() }];
    const [resInsert] = await pool.execute(
      `INSERT INTO content_library (ref_code, bulletin_id, content_type, title, owner_name, source_info, body, status, history_json, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Draft', ?, ?)`,
      [refCode, bulletin_id || null, content_type, String(title).trim(), owner_name || req.user.fullName, String(source_info).trim(), String(body).trim(), JSON.stringify(history), req.user.id]
    );
    const [rows] = await pool.execute("SELECT * FROM content_library WHERE id = ?", [resInsert.insertId]);
    return res.status(201).json({ success: true, message: "Content record saved.", record: rows[0] });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to create content record." });
  }
};

const updateContentRecord = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { bulletin_id, content_type, title, owner_name, source_info, body } = req.body;
    const [rows] = await pool.execute("SELECT * FROM content_library WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Record not found." });
    if (!content_type || !String(title || "").trim() || !String(source_info || "").trim() || !String(body || "").trim()) {
      return res.status(400).json({
        success: false,
        message: "Content type, title, source/reference information, and body are required.",
      });
    }
    const existing = rows[0];
    const history = [...safeJson(existing.history_json, []), { message: "Content record updated", by: req.user.fullName, at: new Date().toISOString() }];
    await pool.execute(
      `UPDATE content_library SET
        bulletin_id = ?,
        content_type = ?,
        title = ?,
        owner_name = ?,
        source_info = ?,
        body = ?,
        version_number = version_number + 1,
        history_json = ?
       WHERE id = ?`,
      [
        bulletin_id ? Number(bulletin_id) : null,
        content_type,
        String(title).trim(),
        owner_name || existing.owner_name || req.user.fullName,
        String(source_info).trim(),
        String(body).trim(),
        JSON.stringify(history),
        id,
      ]
    );
    const [updated] = await pool.execute("SELECT * FROM content_library WHERE id = ?", [id]);
    return res.status(200).json({ success: true, message: "Content record updated.", record: updated[0] });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to update content record." });
  }
};

const reviewContentRecord = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute("SELECT * FROM content_library WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Record not found." });
    const history = [...safeJson(rows[0].history_json, []), { message: "Reviewed", by: req.user.fullName, at: new Date().toISOString() }];
    await pool.execute("UPDATE content_library SET status = 'Reviewed', history_json = ? WHERE id = ?", [JSON.stringify(history), id]);
    return res.status(200).json({ success: true, message: "Content marked as Reviewed." });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to review content record." });
  }
};

// ---------- SUNDAY LEARNING JOURNEY ----------
const getSessions = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT l.*, b.ref_code AS bulletin_ref
       FROM learning_journey l
       LEFT JOIN bulletins b ON b.id = l.bulletin_id
       ORDER BY l.session_date DESC, l.id DESC`
    );
    return res.status(200).json({
      success: true,
      sessions: rows.map((r) => ({ ...r, history: safeJson(r.history_json, []) })),
    });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to fetch sessions." });
  }
};

const createSession = async (req, res) => {
  try {
    const {
      ref_code,
      bulletin_id,
      title,
      speaker_name,
      speaker_id,
      designation,
      organization,
      session_date,
      session_type,
      season,
      session_number,
      key_message,
      summary,
      learnings,
      regulatory_learning,
      reflection,
      source_info,
      speaker_linkedin,
      is_scheduled_preview,
      preview_note,
    } = req.body;
    if (!title || !speaker_name || !summary) {
      return res.status(400).json({ success: false, message: "Title, speaker name, and summary are required." });
    }
    const isPreview = Boolean(is_scheduled_preview) || session_type === "Scheduled Preview";
    if (session_date && isPreview) {
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      if (String(session_date).slice(0, 10) < todayStr) {
        return res.status(400).json({ success: false, message: "Scheduled preview date cannot be in the past." });
      }
    }
    const [cnt] = await pool.execute("SELECT COUNT(*) AS c FROM learning_journey");
    const refCode = ref_code?.trim() || `QLS-${String(Number(cnt[0].c) + 1).padStart(3, "0")}`;
    const history = [{ message: "Session created", by: req.user.fullName, at: new Date().toISOString() }];
    const [resInsert] = await pool.execute(
      `INSERT INTO learning_journey
        (ref_code, bulletin_id, title, speaker_name, speaker_id, designation, organization, session_date, session_type, season, session_number, key_message, summary, learnings, regulatory_learning, reflection, source_info, speaker_linkedin, is_scheduled_preview, preview_note, status, history_json, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Draft', ?, ?)`,
      [
        refCode,
        bulletin_id || null,
        title.trim(),
        speaker_name.trim(),
        speaker_id || null,
        designation || null,
        organization || null,
        session_date || null,
        session_type || "Mentor Talk",
        season || null,
        session_number || null,
        key_message || null,
        summary,
        learnings || null,
        regulatory_learning || null,
        reflection || null,
        source_info || null,
        speaker_linkedin || null,
        isPreview ? 1 : 0,
        preview_note || null,
        JSON.stringify(history),
        req.user.id,
      ]
    );
    const [rows] = await pool.execute("SELECT * FROM learning_journey WHERE id = ?", [resInsert.insertId]);
    return res.status(201).json({ success: true, message: "Session saved.", session: rows[0] });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to save session." });
  }
};

const updateSession = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute("SELECT * FROM learning_journey WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Session not found." });
    const existing = rows[0];
    const b = req.body;
    if (!b.title || !b.speaker_name || !b.summary) {
      return res.status(400).json({ success: false, message: "Title, speaker name, and summary are required." });
    }
    const isPreview = Boolean(b.is_scheduled_preview) || b.session_type === "Scheduled Preview";
    const history = [...safeJson(existing.history_json, []), { message: "Session updated", by: req.user.fullName, at: new Date().toISOString() }];
    await pool.execute(
      `UPDATE learning_journey SET
        ref_code = ?,
        bulletin_id = ?,
        title = ?,
        speaker_name = ?,
        designation = ?,
        organization = ?,
        session_date = ?,
        session_type = ?,
        season = ?,
        session_number = ?,
        key_message = ?,
        summary = ?,
        learnings = ?,
        regulatory_learning = ?,
        reflection = ?,
        source_info = ?,
        speaker_linkedin = ?,
        is_scheduled_preview = ?,
        preview_note = ?,
        history_json = ?
       WHERE id = ?`,
      [
        b.ref_code?.trim() || existing.ref_code,
        b.bulletin_id || null,
        b.title.trim(),
        b.speaker_name.trim(),
        b.designation || null,
        b.organization || null,
        b.session_date || null,
        b.session_type || "Mentor Talk",
        b.season || null,
        b.session_number || null,
        b.key_message || null,
        b.summary,
        b.learnings || null,
        b.regulatory_learning || null,
        b.reflection || null,
        b.source_info || null,
        b.speaker_linkedin || null,
        isPreview ? 1 : 0,
        b.preview_note || null,
        JSON.stringify(history),
        id,
      ]
    );
    const [updated] = await pool.execute("SELECT * FROM learning_journey WHERE id = ?", [id]);
    return res.status(200).json({ success: true, message: "Session updated.", session: updated[0] });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to update session." });
  }
};

const reviewSession = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute("SELECT * FROM learning_journey WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Session not found." });
    const history = [...safeJson(rows[0].history_json, []), { message: "Editorial review completed", by: req.user.fullName, at: new Date().toISOString() }];
    await pool.execute("UPDATE learning_journey SET status = 'Reviewed', history_json = ? WHERE id = ?", [JSON.stringify(history), id]);

    if (rows[0].bulletin_id) {
      const [bRows] = await pool.execute("SELECT * FROM bulletins WHERE id = ?", [rows[0].bulletin_id]);
      if (bRows[0] && !["Published", "Archived"].includes(bRows[0].status)) {
        const secs = safeJson(bRows[0].layout_json, []);
        const sec = secs.find((s) => s.type === "QL Sunday Learning Journey");
        if (sec && !(sec.items || []).some((x) => x.kind === "sessions" && Number(x.id) === id)) {
          sec.items.push({ kind: "sessions", id, ref: rows[0].ref_code, title: rows[0].title });
          await pool.execute("UPDATE bulletins SET layout_json = ?, design_confirmed = 0 WHERE id = ?", [JSON.stringify(secs), bRows[0].id]);
        }
      }
    }
    return res.status(200).json({ success: true, message: "Session marked as Reviewed and linked to bulletin." });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to review session." });
  }
};

// ---------- REGULATORY INTELLIGENCE (GLOBAL & INDIAN) ----------
const getRegulatory = async (req, res) => {
  try {
    const region = req.params.region === "indian" ? "Indian" : "Global";
    const [rows] = await pool.execute(
      `SELECT r.*, b.ref_code AS bulletin_ref
       FROM regulatory_updates r
       LEFT JOIN bulletins b ON b.id = r.bulletin_id
       WHERE r.region_type = ?
       ORDER BY r.event_date DESC, r.id DESC`,
      [region]
    );
    return res.status(200).json({
      success: true,
      records: rows.map((r) => ({ ...r, history: safeJson(r.history_json, []) })),
    });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to fetch regulatory records." });
  }
};

const createRegulatory = async (req, res) => {
  try {
    const region = req.params.region === "indian" ? "Indian" : "Global";
    const b = req.body;
    if (!b.title_or_company || !b.agency_or_authority || !b.summary_observations) {
      return res.status(400).json({ success: false, message: "Title/company, authority/agency, and observations/decision are required." });
    }
    const [cnt] = await pool.execute("SELECT COUNT(*) AS c FROM regulatory_updates WHERE region_type = ?", [region]);
    const refCode = `${region === "Global" ? "FDA" : "IND"}-${String(Number(cnt[0].c) + 1).padStart(3, "0")}`;
    const history = [{ message: "Record created", by: req.user.fullName, at: new Date().toISOString() }];

    const [resInsert] = await pool.execute(
      `INSERT INTO regulatory_updates
        (ref_code, region_type, bulletin_id, title_or_company, agency_or_authority, event_date, marcs_cms, fei_number, inspection_dates, country, product_category, regulation_theme, legal_status, summary_observations, action_taken, impact, key_learning, learn_note, unlearn_note, relearn_note, expected_action, proactive_rec, source_url, source_ref, previous_ref, major_deficiencies, contributor_credit, status, history_json, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Unverified', ?, ?)`,
      [
        refCode,
        region,
        b.bulletin_id || null,
        b.title_or_company.trim(),
        b.agency_or_authority.trim(),
        b.event_date || null,
        b.marcs_cms || null,
        b.fei_number || null,
        b.inspection_dates || null,
        b.country || null,
        b.product_category || null,
        b.regulation_theme || null,
        b.legal_status || null,
        b.summary_observations,
        b.action_taken || null,
        b.impact || null,
        b.key_learning || null,
        b.learn_note || null,
        b.unlearn_note || null,
        b.relearn_note || null,
        b.expected_action || null,
        b.proactive_rec || null,
        b.source_url || null,
        b.source_ref || null,
        b.previous_ref || null,
        b.major_deficiencies || null,
        b.contributor_credit || null,
        JSON.stringify(history),
        req.user.id,
      ]
    );
    const [rows] = await pool.execute("SELECT * FROM regulatory_updates WHERE id = ?", [resInsert.insertId]);
    return res.status(201).json({ success: true, message: "Regulatory record created.", record: rows[0] });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to create regulatory record." });
  }
};

const updateRegulatory = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute("SELECT * FROM regulatory_updates WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Record not found." });
    const existing = rows[0];
    const b = req.body;
    if (!b.title_or_company || !b.agency_or_authority || !b.summary_observations) {
      return res.status(400).json({ success: false, message: "Title/company, authority/agency, and observations/decision are required." });
    }
    const history = [...safeJson(existing.history_json, []), { message: "Record updated", by: req.user.fullName, at: new Date().toISOString() }];
    await pool.execute(
      `UPDATE regulatory_updates SET
        bulletin_id = ?,
        title_or_company = ?,
        agency_or_authority = ?,
        event_date = ?,
        marcs_cms = ?,
        fei_number = ?,
        inspection_dates = ?,
        country = ?,
        product_category = ?,
        regulation_theme = ?,
        legal_status = ?,
        summary_observations = ?,
        action_taken = ?,
        impact = ?,
        key_learning = ?,
        learn_note = ?,
        unlearn_note = ?,
        relearn_note = ?,
        expected_action = ?,
        proactive_rec = ?,
        source_url = ?,
        source_ref = ?,
        previous_ref = ?,
        major_deficiencies = ?,
        contributor_credit = ?,
        history_json = ?
       WHERE id = ?`,
      [
        b.bulletin_id || null,
        b.title_or_company.trim(),
        b.agency_or_authority.trim(),
        b.event_date || null,
        b.marcs_cms || null,
        b.fei_number || null,
        b.inspection_dates || null,
        b.country || null,
        b.product_category || null,
        b.regulation_theme || null,
        b.legal_status || null,
        b.summary_observations,
        b.action_taken || null,
        b.impact || null,
        b.key_learning || null,
        b.learn_note || null,
        b.unlearn_note || null,
        b.relearn_note || null,
        b.expected_action || null,
        b.proactive_rec || null,
        b.source_url || null,
        b.source_ref || null,
        b.previous_ref || null,
        b.major_deficiencies || null,
        b.contributor_credit || null,
        JSON.stringify(history),
        id,
      ]
    );
    const [updated] = await pool.execute("SELECT * FROM regulatory_updates WHERE id = ?", [id]);
    return res.status(200).json({ success: true, message: "Regulatory record updated.", record: updated[0] });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to update regulatory record." });
  }
};

const verifyRegulatory = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const { esign_password, signature_meaning } = req.body;
    await conn.beginTransaction();
    const [rows] = await conn.execute("SELECT * FROM regulatory_updates WHERE id = ? FOR UPDATE", [id]);
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: "Record not found." });
    }
    const r = rows[0];
    if (r.region_type === "Global" && !r.source_url && !r.source_ref) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: "Source document URL or reference status note is required before verifying." });
    }
    if (r.region_type === "Indian" && !r.source_ref && !r.source_url) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: "Source reference or URL is required before verifying." });
    }

    const signResult = await performESign(conn, {
      user: req.user,
      esignPassword: esign_password,
      signatureMeaning: signature_meaning || "Regulatory source verified",
      entityType: "REGULATORY",
      entityId: id,
      actionCode: "VERIFY_REGULATORY_SOURCE",
      fromStatus: r.status,
      toStatus: "Verified",
    });

    const history = [...safeJson(r.history_json, []), { message: "Source verified by Fact Checker", by: req.user.fullName, at: new Date().toISOString() }];
    await conn.execute(
      "UPDATE regulatory_updates SET is_verified = 1, verified_by = ?, verified_at = NOW(), status = 'Verified', history_json = ? WHERE id = ?",
      [req.user.fullName, JSON.stringify(history), id]
    );
    await conn.commit();
    return res.status(200).json({ success: true, message: "Regulatory source verified and e-signed.", esign: signResult });
  } catch (error) {
    await conn.rollback();
    return res.status(error.statusCode || 500).json({ success: false, message: error.message || "Failed to verify regulatory record." });
  } finally {
    conn.release();
  }
};

const approveRegulatory = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const { esign_password, signature_meaning } = req.body;
    await conn.beginTransaction();
    const [rows] = await conn.execute("SELECT * FROM regulatory_updates WHERE id = ? FOR UPDATE", [id]);
    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: "Record not found." });
    }
    const r = rows[0];
    if (!r.is_verified) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: "Fact Checker must verify the source before approval." });
    }
    const signResult = await performESign(conn, {
      user: req.user,
      esignPassword: esign_password,
      signatureMeaning: signature_meaning || "Regulatory content approved for bulletin",
      entityType: "REGULATORY",
      entityId: id,
      actionCode: "APPROVE_REGULATORY_CONTENT",
      fromStatus: r.status,
      toStatus: "Approved",
    });
    const history = [...safeJson(r.history_json, []), { message: "Approved for publication", by: req.user.fullName, at: new Date().toISOString() }];
    await conn.execute("UPDATE regulatory_updates SET status = 'Approved', history_json = ? WHERE id = ?", [JSON.stringify(history), id]);

    if (r.bulletin_id) {
      const [bRows] = await conn.execute("SELECT * FROM bulletins WHERE id = ?", [r.bulletin_id]);
      if (bRows[0] && !["Published", "Archived"].includes(bRows[0].status)) {
        const secs = safeJson(bRows[0].layout_json, []);
        const secType = r.region_type === "Global" ? "Global Regulatory Intelligence" : "Indian Regulatory Intelligence";
        const sec = secs.find((s) => s.type === secType);
        const kind = r.region_type === "Global" ? "global" : "indian";
        if (sec && !(sec.items || []).some((x) => x.kind === kind && Number(x.id) === id)) {
          sec.items.push({ kind, id, ref: r.ref_code, title: r.title_or_company });
          await conn.execute("UPDATE bulletins SET layout_json = ?, design_confirmed = 0 WHERE id = ?", [JSON.stringify(secs), bRows[0].id]);
        }
      }
    }

    await conn.commit();
    return res.status(200).json({ success: true, message: "Regulatory content approved and linked.", esign: signResult });
  } catch (error) {
    await conn.rollback();
    return res.status(error.statusCode || 500).json({ success: false, message: error.message || "Failed to approve regulatory content." });
  } finally {
    conn.release();
  }
};

const carryForwardIndian = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { bulletin_id } = req.body;
    const [rows] = await pool.execute("SELECT * FROM regulatory_updates WHERE id = ? AND region_type = 'Indian'", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Indian regulatory record not found." });
    const src = rows[0];
    const [cnt] = await pool.execute("SELECT COUNT(*) AS c FROM regulatory_updates WHERE region_type = 'Indian'");
    const refCode = `IND-${String(Number(cnt[0].c) + 1).padStart(3, "0")}`;
    const history = [{ message: `Carried forward from ${src.ref_code}`, by: req.user.fullName, at: new Date().toISOString() }];
    const [resInsert] = await pool.execute(
      `INSERT INTO regulatory_updates
        (ref_code, region_type, bulletin_id, title_or_company, agency_or_authority, event_date, legal_status, summary_observations, impact, expected_action, proactive_rec, source_url, source_ref, previous_ref, is_verified, status, history_json, created_by)
       VALUES (?, 'Indian', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'Re-verification required', ?, ?)`,
      [refCode, bulletin_id || null, src.title_or_company, src.agency_or_authority, src.event_date, src.legal_status, src.summary_observations, src.impact, src.expected_action, src.proactive_rec, src.source_url, src.source_ref, src.ref_code, JSON.stringify(history), req.user.id]
    );
    const [created] = await pool.execute("SELECT * FROM regulatory_updates WHERE id = ?", [resInsert.insertId]);
    return res.status(201).json({ success: true, message: "Carried forward (re-verification required).", record: created[0] });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to carry forward record." });
  }
};

// ---------- CONTRIBUTOR & EDITORIAL DIRECTORY ----------
const getDirectory = async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM contributors_directory ORDER BY id DESC");
    return res.status(200).json({ success: true, members: rows });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to fetch directory." });
  }
};

const createDirectoryMember = async (req, res) => {
  try {
    const { full_name, professional_title, designation, organization, specialization, email, linkedin_url, editorial_role, status } = req.body;
    if (!full_name) return res.status(400).json({ success: false, message: "Full name is required." });
    const [cnt] = await pool.execute("SELECT COUNT(*) AS c FROM contributors_directory");
    const refCode = `MEM-${String(Number(cnt[0].c) + 1).padStart(3, "0")}`;
    const [resInsert] = await pool.execute(
      `INSERT INTO contributors_directory (ref_code, full_name, professional_title, designation, organization, specialization, email, linkedin_url, editorial_role, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [refCode, full_name.trim(), professional_title || null, designation || null, organization || null, specialization || null, email || null, linkedin_url || null, editorial_role || null, status || "Active"]
    );
    const [rows] = await pool.execute("SELECT * FROM contributors_directory WHERE id = ?", [resInsert.insertId]);
    return res.status(201).json({ success: true, message: "Directory member added.", member: rows[0] });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to add directory member." });
  }
};

const updateDirectoryMember = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { full_name, professional_title, designation, organization, specialization, email, linkedin_url, editorial_role, status } = req.body;
    await pool.execute(
      `UPDATE contributors_directory SET
        full_name = COALESCE(?, full_name),
        professional_title = ?,
        designation = ?,
        organization = ?,
        specialization = ?,
        email = ?,
        linkedin_url = ?,
        editorial_role = ?,
        status = COALESCE(?, status)
       WHERE id = ?`,
      [full_name || null, professional_title || null, designation || null, organization || null, specialization || null, email || null, linkedin_url || null, editorial_role || null, status || null, id]
    );
    const [rows] = await pool.execute("SELECT * FROM contributors_directory WHERE id = ?", [id]);
    return res.status(200).json({ success: true, message: "Directory member updated.", member: rows[0] });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to update directory member." });
  }
};

// ---------- PUBLISHED EDITIONS ----------
const getPublishedEditions = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT pe.*, b.ref_code, b.cover_message, b.chief_name, b.description
       FROM published_editions pe
       LEFT JOIN bulletins b ON b.id = pe.bulletin_id
       ORDER BY pe.publication_date DESC, pe.id DESC`
    );
    return res.status(200).json({
      success: true,
      editions: rows.map((r) => ({ ...r, snapshot: safeJson(r.snapshot_json, null) })),
    });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to load published editions." });
  }
};

// ---------- NOTIFICATIONS ----------
const getNotifications = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 100`,
      [req.user.id]
    );
    return res.status(200).json({ success: true, notifications: rows });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to fetch notifications." });
  }
};

const markNotificationRead = async (req, res) => {
  try {
    if (req.params.id === "all") {
      await pool.execute("UPDATE notifications SET is_read = 1 WHERE user_id = ?", [req.user.id]);
    } else {
      await pool.execute("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?", [Number(req.params.id), req.user.id]);
    }
    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to update notification." });
  }
};

// ---------- ANALYTICS & REPORTS ----------
const getAnalytics = async (req, res) => {
  try {
    const bulletinId = req.query.bulletinId ? Number(req.query.bulletinId) : null;
    const artWhere = bulletinId ? "WHERE bulletin_id = ?" : "";
    const regWhere = bulletinId ? "WHERE bulletin_id = ?" : "";
    const params = bulletinId ? [bulletinId] : [];

    const [[articles], [bulletins], [regGlobal]] = await Promise.all([
      pool.execute(`SELECT id, ref_code, title, category, author_name, status, submitted_at, created_at FROM articles ${artWhere}`, params),
      pool.execute(`SELECT id, ref_code, bulletin_title, status FROM bulletins`),
      pool.execute(`SELECT regulation_theme, status FROM regulatory_updates ${regWhere}`, params),
    ]);

    const byCategory = {};
    const byAuthor = {};
    const byMonth = {};
    const decisions = { Accepted: 0, Rejected: 0, Deferred: 0 };

    for (const a of articles) {
      const cat = a.category || "Uncategorized";
      byCategory[cat] = (byCategory[cat] || 0) + 1;
      const auth = a.author_name || "Unknown";
      byAuthor[auth] = (byAuthor[auth] || 0) + 1;
      const dt = a.submitted_at || a.created_at;
      if (dt) {
        const ym = new Date(dt).toISOString().slice(0, 7);
        byMonth[ym] = (byMonth[ym] || 0) + 1;
      }
      if (["Accepted", "Assigned to Bulletin", "Published"].includes(a.status)) decisions.Accepted++;
      if (a.status === "Rejected") decisions.Rejected++;
      if (a.status === "Deferred") decisions.Deferred++;
    }

    const byPubStatus = {};
    for (const b of bulletins) byPubStatus[b.status] = (byPubStatus[b.status] || 0) + 1;

    const byRegTheme = {};
    for (const r of regGlobal) {
      const t = r.regulation_theme || "General";
      byRegTheme[t] = (byRegTheme[t] || 0) + 1;
    }

    return res.status(200).json({
      success: true,
      analytics: {
        totals: {
          submitted: articles.filter((a) => a.submitted_at || a.status !== "Draft").length,
          accepted: decisions.Accepted,
          openReviews: articles.filter((a) => ["Submitted", "Resubmitted", "Under Editorial Screening", "Under Technical Review", "Under Fact Checking", "Awaiting Editor-in-Chief Decision"].includes(a.status)).length,
          publishedIssues: bulletins.filter((b) => ["Published", "Archived"].includes(b.status)).length,
        },
        byCategory: Object.entries(byCategory).map(([name, value]) => ({ name, value })),
        byAuthor: Object.entries(byAuthor).map(([name, value]) => ({ name, value })),
        byMonth: Object.entries(byMonth).map(([name, value]) => ({ name, value })),
        decisions: Object.entries(decisions).map(([name, value]) => ({ name, value })),
        publicationProgress: Object.entries(byPubStatus).map(([name, value]) => ({ name, value })),
        regulatoryByTheme: Object.entries(byRegTheme).map(([name, value]) => ({ name, value })),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to load analytics." });
  }
};

// ---------- ADMIN: AUDIT LOGS, ESIGN LOGS, SETTINGS & BACKUP ----------
const getAdminAuditLogs = async (req, res) => {
  try {
    const [auditLogs] = await pool.execute("SELECT * FROM audit_logs ORDER BY id DESC LIMIT 200");
    const [esignLogs] = await pool.execute(
      `SELECT e.*, u.username, u.full_name FROM esign_audit_logs e LEFT JOIN users u ON u.id = e.user_id ORDER BY e.id DESC LIMIT 200`
    );
    return res.status(200).json({ success: true, auditLogs, esignLogs });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to load audit logs." });
  }
};

const getSettings = async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM system_settings");
    const settings = Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
    return res.status(200).json({ success: true, settings });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to fetch settings." });
  }
};

const updateSettings = async (req, res) => {
  try {
    const { bulletin_prefix } = req.body;
    if (bulletin_prefix) {
      const clean = String(bulletin_prefix).trim().toUpperCase();
      if (!/^[A-Z0-9]{2,12}$/.test(clean)) {
        return res.status(400).json({ success: false, message: "Prefix must be 2–12 letters or digits." });
      }
      await pool.execute(
        "INSERT INTO system_settings (setting_key, setting_value) VALUES ('bulletin_prefix', ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)",
        [clean]
      );
      await recordAuditLog({
        user: req.user,
        actionType: "SETTINGS_UPDATED",
        entityType: "SYSTEM",
        details: `Updated bulletin_prefix to ${clean}`,
      });
    }
    return res.status(200).json({ success: true, message: "Settings updated." });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to update settings." });
  }
};

const exportBackup = async (req, res) => {
  try {
    const tables = [
      "roles",
      "bulletins",
      "calls_for_articles",
      "articles",
      "article_versions",
      "submissions",
      "editorial_comments",
      "content_library",
      "learning_journey",
      "regulatory_updates",
      "contributors_directory",
      "published_editions",
      "proofreading_records",
      "final_bulletin_approvals",
      "esign_audit_logs",
      "audit_logs",
      "system_settings",
    ];
    const dump = {};
    for (const t of tables) {
      const [rows] = await pool.query(`SELECT * FROM \`${t}\``);
      dump[t] = rows;
    }
    await recordAuditLog({
      user: req.user,
      actionType: "BACKUP_EXPORTED",
      entityType: "SYSTEM",
      details: "Exported full MySQL JSON backup",
    });
    return res.status(200).json({
      success: true,
      format: "quality-learners-bulletin-mysql-backup",
      exportedAt: new Date().toISOString(),
      data: dump,
    });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to export backup." });
  }
};

module.exports = {
  getContentLibrary,
  createContentRecord,
  updateContentRecord,
  reviewContentRecord,
  getSessions,
  createSession,
  updateSession,
  reviewSession,
  getRegulatory,
  createRegulatory,
  updateRegulatory,
  verifyRegulatory,
  approveRegulatory,
  carryForwardIndian,
  getDirectory,
  createDirectoryMember,
  updateDirectoryMember,
  getPublishedEditions,
  getNotifications,
  markNotificationRead,
  getAnalytics,
  getAdminAuditLogs,
  getSettings,
  updateSettings,
  exportBackup,
};
