const bcrypt = require("bcrypt");
const { pool } = require("../config/db");
const Publishing = require("../models/Publishing");
const User = require("../models/User");
const { recordESignatureAudit } = require("../services/esignAuditService");

const getLoggedInUser = async (req) => {
  if (!req.user?.id) return null;
  const user = await User.getById(req.user.id);
  if (!user || user.status !== "Active") return null;
  return user;
};

const verifySignerPassword = async (userId, esignPassword) => {
  const [rows] = await pool.execute(
    "SELECT id, password, status FROM users WHERE id = ?",
    [userId]
  );

  if (rows.length === 0 || rows[0].status !== "Active") {
    return {
      ok: false,
      status: 401,
      message: "Signer account not found or inactive",
    };
  }

  const valid = await bcrypt.compare(
    String(esignPassword || ""),
    rows[0].password
  );

  if (!valid) {
    return {
      ok: false,
      status: 401,
      message: "E-signature failed: invalid password",
    };
  }

  return { ok: true };
};

// Create publishing record (WITH E-SIGN + AUDIT LOG IN TRANSACTION)
const createPublishing = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const user = await getLoggedInUser(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Active logged-in user not found",
      });
    }

    const {
      workflow_id,
      bulletin_title,
      status,
      esign_password,
      signature_meaning,
    } = req.body;

    if (!workflow_id || !bulletin_title) {
      return res.status(400).json({
        success: false,
        message: "Workflow ID and bulletin title are required",
      });
    }

    if (
      !esign_password ||
      !signature_meaning ||
      !String(signature_meaning).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "E-signature password and signature meaning are required",
      });
    }

    const signCheck = await verifySignerPassword(user.id, esign_password);
    if (!signCheck.ok) {
      return res.status(signCheck.status).json({
        success: false,
        message: signCheck.message,
      });
    }

    await conn.beginTransaction();

    const initialStatus = status || "Draft";

    const [insertRes] = await conn.execute(
      `INSERT INTO publishing (workflow_id, bulletin_title, status)
       VALUES (?, ?, ?)`,
      [workflow_id, bulletin_title, initialStatus]
    );

    const publishingId = insertRes.insertId;
    const signedAt = new Date();

    const audit = await recordESignatureAudit(
      {
        userId: user.id,
        roleName: user.role,
        entityType: "PUBLISHING",
        entityId: publishingId,
        actionCode: "CREATE_PUBLISHING",
        fromStatus: null,
        toStatus: initialStatus,
        signatureMeaning: String(signature_meaning).trim(),
        signedAt,
      },
      conn
    );

    await conn.commit();

    return res.status(201).json({
      success: true,
      message: "Publishing record created and e-signed successfully",
      publishingId,
      signed_by: user.full_name,
      role: user.role,
      signed_at: signedAt.toISOString(),
      signature_hash: audit.signatureHash,
      audit_id: audit.auditId,
    });
  } catch (error) {
    await conn.rollback();
    console.error("Create publishing error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create publishing record",
    });
  } finally {
    conn.release();
  }
};

// Get all publishing records
const getAllPublishing = async (req, res) => {
  try {
    const publishing = await Publishing.getAllPublishing();

    res.status(200).json({
      success: true,
      count: publishing.length,
      publishing,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get publishing record by ID
const getPublishingById = async (req, res) => {
  try {
    const record = await Publishing.getPublishingById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Publishing record not found",
      });
    }

    res.status(200).json({
      success: true,
      publishing: record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update publishing status (WITH E-SIGN + AUDIT LOG IN TRANSACTION)
const updatePublishingStatus = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const user = await getLoggedInUser(req);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Active logged-in user not found",
      });
    }

    const id = Number(req.params.id);
    const { status, esign_password, signature_meaning } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid publishing ID",
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Publishing status is required",
      });
    }

    if (
      !esign_password ||
      !signature_meaning ||
      !String(signature_meaning).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "E-signature password and signature meaning are required",
      });
    }

    const signCheck = await verifySignerPassword(user.id, esign_password);
    if (!signCheck.ok) {
      return res.status(signCheck.status).json({
        success: false,
        message: signCheck.message,
      });
    }

    await conn.beginTransaction();

    const [rows] = await conn.execute(
      "SELECT id, status FROM publishing WHERE id = ? FOR UPDATE",
      [id]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({
        success: false,
        message: "Publishing record not found",
      });
    }

    const prevStatus = rows[0].status || null;

    const [updateRes] = await conn.execute(
      "UPDATE publishing SET status = ? WHERE id = ?",
      [status, id]
    );

    if (!updateRes.affectedRows) {
      await conn.rollback();
      return res.status(400).json({
        success: false,
        message: "Publishing status was not updated",
      });
    }

    const signedAt = new Date();
    const audit = await recordESignatureAudit(
      {
        userId: user.id,
        roleName: user.role,
        entityType: "PUBLISHING",
        entityId: id,
        actionCode: "UPDATE_PUBLISHING_STATUS",
        fromStatus: prevStatus,
        toStatus: status,
        signatureMeaning: String(signature_meaning).trim(),
        signedAt,
      },
      conn
    );

    await conn.commit();

    return res.status(200).json({
      success: true,
      message: "Publishing status e-signed and updated successfully",
      signed_by: user.full_name,
      role: user.role,
      from_status: prevStatus,
      to_status: status,
      signed_at: signedAt.toISOString(),
      signature_hash: audit.signatureHash,
      audit_id: audit.auditId,
    });
  } catch (error) {
    await conn.rollback();
    console.error("Update publishing status error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update publishing status",
    });
  } finally {
    conn.release();
  }
};

// Delete publishing record
const deletePublishing = async (req, res) => {
  try {
    const deleted = await Publishing.deletePublishing(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Publishing record not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Publishing record deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createPublishing,
  getAllPublishing,
  getPublishingById,
  updatePublishingStatus,
  deletePublishing,
};