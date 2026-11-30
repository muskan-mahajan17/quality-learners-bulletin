const crypto = require("crypto");
const { pool } = require("../config/db");

function generateSignatureHash(payload) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");
}

async function recordESignatureAudit(
  {
    userId,
    roleName,
    entityType,
    entityId,
    actionCode,
    fromStatus = null,
    toStatus = null,
    signatureMeaning,
    signedAt = new Date(),
  },
  dbExecutor = pool
) {
  const signedIso = new Date(signedAt).toISOString();

  const signatureHash = generateSignatureHash({
    userId,
    roleName,
    entityType,
    entityId,
    actionCode,
    fromStatus,
    toStatus,
    signatureMeaning,
    signedIso,
  });

  const [result] = await dbExecutor.execute(
    `INSERT INTO esign_audit_logs
      (user_id, role_name, entity_type, entity_id, action_code, from_status, to_status, signature_meaning, signature_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      roleName,
      entityType,
      entityId,
      actionCode,
      fromStatus,
      toStatus,
      signatureMeaning,
      signatureHash,
    ]
  );

  return {
    auditId: result.insertId,
    signatureHash,
    signedAt: signedIso,
  };
}

module.exports = { recordESignatureAudit, generateSignatureHash };