const db = require("../config/db");
const crypto = require("crypto");

module.exports = async function apiKeyAuth(req, res, next) {
  try {
    const apiKey = req.headers["x-api-key"];
    if (!apiKey) {
      return res.status(401).json({ status: "FAIL", message: "API key missing" });
    }

    const keyHash = crypto.createHash("sha256").update(apiKey).digest("hex");

    const result = await db.query(
      "SELECT id FROM api_keys WHERE key_hash = $1",
      [keyHash]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ status: "FAIL", message: "Invalid API key" });
    }

    req.apiKey = apiKey;
    next();
  } catch (err) {
    res.status(500).json({ status: "FAIL", message: "Auth error" });
  }
};
