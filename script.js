const API_BASE = "http://localhost:3000";

const clientNameInput = document.getElementById("clientName");
const createApiKeyBtn = document.getElementById("createApiKeyBtn");
const apiKeyOutput = document.getElementById("apiKeyOutput");

const apiKeyInput = document.getElementById("apiKeyInput");
const postTransactionBtn = document.getElementById("postTransactionBtn");
const transactionOutput = document.getElementById("transactionOutput");

const verifyLedgerBtn = document.getElementById("verifyLedgerBtn");
const ledgerStatus = document.getElementById("ledgerStatus");

// 1️⃣ Create API Key
createApiKeyBtn.addEventListener("click", async () => {
  const clientName = clientNameInput.value.trim();
  if (!clientName) return alert("Enter client name!");

  try {
    const res = await fetch(`${API_BASE}/create-api-key`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientName })
    });
    const data = await res.json();
    if (res.ok) {
      apiKeyOutput.textContent = `API Key: ${data.apiKey}`;
      apiKeyInput.value = data.apiKey; // auto-fill for transaction
    } else {
      apiKeyOutput.textContent = `Error: ${data.message}`;
    }
  } catch (err) {
    apiKeyOutput.textContent = `Error: ${err.message}`;
  }
});

// 2️⃣ Post Transaction
postTransactionBtn.addEventListener("click", async () => {
  const apiKey = apiKeyInput.value.trim();
  if (!apiKey) return alert("Enter API key!");

  try {
    const res = await fetch(`${API_BASE}/transaction`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey }
    });
    const data = await res.json();
    transactionOutput.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    transactionOutput.textContent = `Error: ${err.message}`;
  }
});

// 3️⃣ Verify Ledger
verifyLedgerBtn.addEventListener("click", async () => {
  ledgerStatus.textContent = "Verifying...";
  try {
    const res = await fetch(`${API_BASE}/verify-ledger`);
    const data = await res.json();
    ledgerStatus.textContent = data.message;
  } catch (err) {
    ledgerStatus.textContent = err?.message || "Ledger verification failed";
  }
});
