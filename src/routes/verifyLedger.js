const express = require("express");
const router = express.Router();
const db = require("../config/db");
const generateHash = require("../utils/hash");

router.get("/verify-ledger", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM transactions ORDER BY created_at ASC"
    );

    const rows = result.rows;
    if (rows.length === 0) {
      return res.json({ status: "SUCCESS", message: "Ledger empty" });
    }

    for (let i = 0; i < rows.length; i++) {
      const tx = rows[i];
      const expectedPrev = i === 0 ? "GENESIS" : rows[i - 1].hash;

      if (tx.prev_hash !== expectedPrev) {
        return res.status(400).json({
          status: "FAIL",
          message: "Ledger tampering detected (prev_hash mismatch)",
          transactionId: tx.id
        });
      }

      const recomputed = generateHash([
        tx.api_key,
        tx.ip_address,
        tx.decision,
        tx.risk_score,
        (tx.rules_triggered || []).join(","),
        tx.prev_hash
      ].join("|"));

      if (tx.hash !== recomputed) {
        return res.status(400).json({
          status: "FAIL",
          message: "Ledger tampering detected (hash mismatch)",
          transactionId: tx.id
        });
      }
    }

    res.json({
      status: "SUCCESS",
      message: "Ledger integrity verified",
      totalTransactions: rows.length
    });
  } catch (err) {
    res.status(500).json({ status: "FAIL", message: err.message });
  }
});

module.exports = router;
