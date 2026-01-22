const express = require("express");
const router = express.Router();
const db = require("../config/db");
const crypto = require("crypto");

function generateApiKey() {
  return "rk_live_" + crypto.randomBytes(24).toString("hex");
}

function hashApiKey(key) {
  return crypto.createHash("sha256").update(key).digest("hex");
}




router.post("/create-api-key", async (req, res) => {
  try {
    const { clientName } = req.body; // now using client name

    if (!clientName) {
      return res.status(400).json({
        status: "FAIL",
        message: "clientName is required"
      });
    }

    // Check if client exists in clients table
    const clientResult = await db.query(
      "SELECT id FROM clients WHERE name=$1",
      [clientName]
    );

    if (clientResult.rows.length === 0) {
      return res.status(403).json({
        status: "FAIL",
        message: "Client not approved"
      });
    }

    const clientId = clientResult.rows[0].id;
    const apiKey = generateApiKey();
    const keyHash = hashApiKey(apiKey);

    await db.query(
      "INSERT INTO api_keys (key_hash, owner, client_id) VALUES ($1, $2, $3)",
      [keyHash, clientName, clientId]
    );

    res.json({
      status: "SUCCESS",
      apiKey,
      note: "Store this key securely. It will not be shown again."
    });

  } catch (err) {
    console.error("❌ CREATE API KEY ERROR:", err.message);
    res.status(500).json({
      status: "FAIL",
      message: err.message
    });
  }
});




module.exports = router;
