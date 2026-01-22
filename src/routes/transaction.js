const express = require("express");
const router = express.Router();
const redis = require("../config/redis");
const evaluateFraud = require("../fraud/evaluator");
const generateHash = require("../utils/hash");
const db = require("../config/db");
const apiKeyAuth = require("../middleware/apiKeyAuth");

router.post("/", apiKeyAuth, async (req, res) => {
  try {
    const apiKey = req.apiKey;
    const ip = req.ip;

    const key = `rate:${apiKey}`;
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, 60);

    const fraudResult = await evaluateFraud({
      ip,
      requestCount: count
    });

    const { decision, riskScore, rulesTriggered } = fraudResult;

    const lastTx = await db.query(
      "SELECT hash FROM transactions ORDER BY created_at DESC LIMIT 1"
    );

    const prevHash =
      lastTx.rows.length === 0 ? "GENESIS" : lastTx.rows[0].hash;

    const dataToHash = [
      apiKey,
      ip,
      decision,
      riskScore,
      rulesTriggered.join(","),
      prevHash
    ].join("|");

    const currentHash = generateHash(dataToHash);

    await db.query(
      `INSERT INTO transactions
      (api_key, ip_address, decision, risk_score, rules_triggered, hash, prev_hash)
      VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        apiKey,
        ip,
        decision,
        riskScore,
        rulesTriggered,
        currentHash,
        prevHash
      ]
    );

    res.json({ status: "SUCCESS", ...fraudResult });
  } catch (err) {
    res.status(500).json({ status: "FAIL", message: err.message });
  }
});

module.exports = router;
