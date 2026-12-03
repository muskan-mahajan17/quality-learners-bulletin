const { pool } = require("../config/db");
const { recordAuditLog, createNotification } = require("../utils/rbac");

function parseJson(val, fb) {
  if (!val) return fb;
  if (typeof val !== "string") return val;
  try {
    return JSON.parse(val);
  } catch {
    return fb;
  }
}

function hydrateCall(row) {
  return {
    ...row,
    categories: parseJson(row.categories_json, []),
    targets: parseJson(row.targets_json, []),
    responses: parseJson(row.responses_json, {}),
    history: parseJson(row.history_json, []),
  };
}

const getAllCalls = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, b.ref_code AS bulletin_ref, b.bulletin_title
       FROM calls_for_articles c
       LEFT JOIN bulletins b ON b.id = c.bulletin_id
       ORDER BY c.id DESC`
    );
    const hydrated = rows.map(hydrateCall);
    if (!req.user.hasRole("Editorial Coordinator")) {
      return res.status(200).json({
        success: true,
        calls: hydrated.filter((c) => c.status !== "Draft"),
      });
    }
    return res.status(200).json({ success: true, calls: hydrated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch calls for articles." });
  }
};

const createCall = async (req, res) => {
  try {
    const { bulletin_id, theme, topics, guidelines, word_count, reference_req, deadline, coordinator, categories, targets } = req.body;
    if (!bulletin_id || !theme || !guidelines || !deadline) {
      return res.status(400).json({ success: false, message: "Bulletin, theme, guidelines, and deadline are required." });
    }
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (String(deadline).slice(0, 10) < todayStr) {
      return res.status(400).json({ success: false, message: "Submission deadline cannot be in the past. Select today or a future date." });
    }
    const [cntRows] = await pool.execute("SELECT COUNT(*) AS cnt FROM calls_for_articles");
    const refCode = `CFA-${String(Number(cntRows[0].cnt) + 1).padStart(3, "0")}`;
    const history = [{ message: "Invitation created", by: req.user.fullName, at: new Date().toISOString() }];

    const [result] = await pool.execute(
      `INSERT INTO calls_for_articles
        (ref_code, bulletin_id, theme, topics, guidelines, word_count, reference_req, deadline, coordinator, categories_json, targets_json, responses_json, status, history_json, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', 'Draft', ?, ?)`,
      [
        refCode,
        Number(bulletin_id),
        theme.trim(),
        topics || null,
        guidelines.trim(),
        word_count || null,
        reference_req || null,
        deadline,
        coordinator || req.user.fullName,
        JSON.stringify(Array.isArray(categories) ? categories : []),
        JSON.stringify(Array.isArray(targets) ? targets : []),
        JSON.stringify(history),
        req.user.id,
      ]
    );

    await recordAuditLog({
      user: req.user,
      actionType: "CALL_CREATED",
      entityType: "CALL_FOR_ARTICLES",
      entityId: result.insertId,
      details: `Created ${refCode}: ${theme}`,
    });

    const [created] = await pool.execute("SELECT * FROM calls_for_articles WHERE id = ?", [result.insertId]);
    return res.status(201).json({ success: true, message: "Invitation created.", call: hydrateCall(created[0]) });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create invitation." });
  }
};

const updateCall = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute("SELECT * FROM calls_for_articles WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Invitation not found." });
    const existing = hydrateCall(rows[0]);
    if (existing.status === "Closed") return res.status(400).json({ success: false, message: "Closed invitations cannot be edited." });

    const { bulletin_id, theme, topics, guidelines, word_count, reference_req, deadline, coordinator, categories, targets } = req.body;
    if (deadline) {
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const existingDeadline = existing.deadline ? String(existing.deadline).slice(0, 10) : "";
      const nextDeadline = String(deadline).slice(0, 10);
      if (nextDeadline !== existingDeadline && nextDeadline < todayStr) {
        return res.status(400).json({ success: false, message: "Submission deadline cannot be in the past. Select today or a future date." });
      }
    }
    const history = [...existing.history, { message: "Invitation updated", by: req.user.fullName, at: new Date().toISOString() }];

    await pool.execute(
      `UPDATE calls_for_articles SET
        bulletin_id = COALESCE(?, bulletin_id),
        theme = COALESCE(?, theme),
        topics = ?,
        guidelines = COALESCE(?, guidelines),
        word_count = ?,
        reference_req = ?,
        deadline = COALESCE(?, deadline),
        coordinator = COALESCE(?, coordinator),
        categories_json = COALESCE(?, categories_json),
        targets_json = COALESCE(?, targets_json),
        history_json = ?
       WHERE id = ?`,
      [
        bulletin_id ? Number(bulletin_id) : null,
        theme || null,
        topics ?? existing.topics,
        guidelines || null,
        word_count ?? existing.word_count,
        reference_req ?? existing.reference_req,
        deadline || null,
        coordinator || null,
        categories ? JSON.stringify(categories) : null,
        targets ? JSON.stringify(targets) : null,
        JSON.stringify(history),
        id,
      ]
    );
    const [updated] = await pool.execute("SELECT * FROM calls_for_articles WHERE id = ?", [id]);
    return res.status(200).json({ success: true, message: "Invitation updated.", call: hydrateCall(updated[0]) });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update invitation." });
  }
};

const callAction = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { action } = req.body;
    const [rows] = await pool.execute("SELECT * FROM calls_for_articles WHERE id = ?", [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: "Invitation not found." });
    const call = hydrateCall(rows[0]);

    if (["accept", "decline"].includes(action)) {
      if (!req.user.hasRole("Contributor / Author")) {
        return res.status(403).json({ success: false, message: "Only Contributors / Authors can respond to invitations." });
      }
      if (call.status !== "Open") {
        return res.status(400).json({ success: false, message: "Invitation is not open." });
      }
      const responses = {
        ...call.responses,
        [req.user.username]: {
          name: req.user.fullName,
          status: action === "accept" ? "Accepted" : "Declined",
          at: new Date().toISOString(),
        },
      };
      const history = [
        ...call.history,
        { message: `${req.user.fullName} ${action === "accept" ? "accepted" : "declined"} invitation`, by: req.user.fullName, at: new Date().toISOString() },
      ];
      await pool.execute("UPDATE calls_for_articles SET responses_json = ?, history_json = ? WHERE id = ?", [
        JSON.stringify(responses),
        JSON.stringify(history),
        id,
      ]);
      await createNotification({
        targetRole: "Editorial Coordinator",
        title: "Invitation Response",
        message: `${req.user.fullName} ${action === "accept" ? "accepted" : "declined"} ${call.ref_code}.`,
        type: "Info",
        targetType: "CALL",
        targetId: id,
      });
      const [updated] = await pool.execute("SELECT * FROM calls_for_articles WHERE id = ?", [id]);
      return res.status(200).json({ success: true, message: `Invitation ${action}ed.`, call: hydrateCall(updated[0]) });
    }

    if (!req.user.hasRole("Editorial Coordinator")) {
      return res.status(403).json({ success: false, message: "Only Editorial Coordinator can manage invitations." });
    }

    let nextStatus = call.status;
    let msg = "";
    if (action === "send") {
      nextStatus = "Open";
      msg = "In-app invitations sent";
      if (call.bulletin_id) {
        const [bRows] = await pool.execute("SELECT id, status, history_json FROM bulletins WHERE id = ?", [call.bulletin_id]);
        if (bRows[0] && bRows[0].status === "Draft") {
          const bHist = [...parseJson(bRows[0].history_json, []), { message: "Open for Submissions (via Call for Articles)", by: req.user.fullName, at: new Date().toISOString() }];
          await pool.execute("UPDATE bulletins SET status = 'Open for Submissions', history_json = ? WHERE id = ?", [JSON.stringify(bHist), call.bulletin_id]);
        }
      }
    } else if (action === "remind") {
      if (call.status !== "Open") return res.status(400).json({ success: false, message: "Only open invitations can send reminders." });
      msg = "In-app reminders sent";
    } else if (action === "close") {
      nextStatus = "Closed";
      msg = "Invitation closed";
    } else {
      return res.status(400).json({ success: false, message: "Invalid action." });
    }

    const history = [...call.history, { message: msg, by: req.user.fullName, at: new Date().toISOString() }];
    await pool.execute("UPDATE calls_for_articles SET status = ?, history_json = ? WHERE id = ?", [
      nextStatus,
      JSON.stringify(history),
      id,
    ]);

    if (action === "send" || action === "remind") {
      await createNotification({
        targetRole: "Contributor / Author",
        title: action === "send" ? "Call for Articles Invitation" : "Submission Deadline Reminder",
        message: `${call.ref_code} · ${call.theme} (Deadline: ${call.deadline ? String(call.deadline).slice(0, 10) : "TBD"})`,
        type: "Info",
        targetType: "CALL",
        targetId: id,
      });
    }

    const [updated] = await pool.execute("SELECT * FROM calls_for_articles WHERE id = ?", [id]);
    return res.status(200).json({ success: true, message: msg, call: hydrateCall(updated[0]) });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update invitation." });
  }
};

module.exports = { getAllCalls, createCall, updateCall, callAction };
