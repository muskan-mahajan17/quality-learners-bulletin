const bcrypt = require("bcrypt");
const { recordESignatureAudit } = require("../services/esignAuditService");
const { recordAuditLog } = require("./rbac");

async function verifySignerCredentials(conn, userId, esignPassword) {
  if (!esignPassword) {
    return { ok: false, status: 400, message: "E-signature password is required." };
  }
  const [rows] = await conn.execute(
    "SELECT id, username, full_name, password, role, status FROM users WHERE id = ?",
    [userId]
  );
  if (rows.length === 0 || rows[0].status !== "Active") {
    return { ok: false, status: 401, message: "Signer account not found or inactive." };
  }
  const valid = await bcrypt.compare(String(esignPassword), rows[0].password);
  if (!valid) {
    return { ok: false, status: 401, message: "E-signature verification failed: invalid password." };
  }
  return { ok: true, signer: rows[0] };
}

async function performESign(conn, { user, esignPassword, signatureMeaning, entityType, entityId, actionCode, fromStatus = null, toStatus = null }) {
  if (!signatureMeaning || !String(signatureMeaning).trim()) {
    const err = new Error("Signature meaning is required for e-signature.");
    err.statusCode = 400;
    throw err;
  }

  const check = await verifySignerCredentials(conn, user.id, esignPassword);
  if (!check.ok) {
    const err = new Error(check.message);
    err.statusCode = check.status;
    throw err;
  }

  const signedAt = new Date();
  const roleLabel = (
    Array.isArray(user.roles) && user.roles.length > 0
      ? user.roles.join(", ")
      : user.canonicalRole || user.role || ""
  ).slice(0, 98);

  const audit = await recordESignatureAudit(
    {
      userId: user.id,
      roleName: roleLabel,
      entityType,
      entityId,
      actionCode,
      fromStatus,
      toStatus,
      signatureMeaning: String(signatureMeaning).trim(),
      signedAt,
    },
    conn
  );

  await recordAuditLog(
    {
      user,
      actionType: `ESIGN_${actionCode}`,
      entityType,
      entityId,
      details: `${fromStatus || "—"} -> ${toStatus || "—"} | Meaning: ${String(signatureMeaning).trim()} | Hash: ${audit.signatureHash}`,
    },
    conn
  );

  return {
    auditId: audit.auditId,
    signatureHash: audit.signatureHash,
    signedAt: audit.signedAt,
    signedBy: check.signer.full_name,
    role: roleLabel,
    roles: user.roles || [user.canonicalRole || user.role],
  };
}

module.exports = { verifySignerCredentials, performESign };
