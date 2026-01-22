const express = require("express");
require("dotenv").config();

const app = express();
app.use(express.json());

const redis = require("./config/redis");
const db = require("./config/db");

/* Health logs */
redis.ping().then(() => console.log("✅ Redis connected"));
db.query("SELECT 1").then(() => console.log("✅ PostgreSQL connected"));
const cors = require("cors");
app.use(cors({
  origin: "*" // or "http://localhost:50855" for more strict
}));

/* Routes */
const apiKeyRoutes = require("./routes/apiKeys");
const transactionRoutes = require("./routes/transaction");
const verifyLedgerRoutes = require("./routes/verifyLedger");

app.use("/", apiKeyRoutes);
app.use("/transaction", transactionRoutes);
app.use("/", verifyLedgerRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

