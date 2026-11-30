const bcrypt = require("bcrypt");
const { pool } = require("../config/db");

const verifyESignature = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const { esign_password, signature_meaning } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: active user session required for e-signature",
      });
    }

    if (!esign_password || !signature_meaning || !String(signature_meaning).trim()) {
      return res.status(400).json({
        success: false,
        message: "E-signature password and signature meaning are required",
      });
    }

    const [rows] = await pool.execute(
      "SELECT id, password, status FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0 || rows[0].status !== "Active") {
      return res.status(401).json({
        success: false,
        message: "Signer account not found or inactive",
      });
    }

    const isValid = await bcrypt.compare(esign_password, rows[0].password);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "E-signature failed: invalid password",
      });
    }

    req.esign = {
      verified: true,
      signatureMeaning: String(signature_meaning).trim(),
      signedAt: new Date(),
    };

    next();
  } catch (error) {
    console.error("E-Signature Middleware Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "E-signature verification error",
    });
  }
};

module.exports = { verifyESignature };