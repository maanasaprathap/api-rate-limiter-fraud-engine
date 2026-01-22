module.exports = async function evaluateFraud({ ip, requestCount }) {
  let riskScore = 0;
  const rulesTriggered = [];

  if (requestCount > 5) {
    riskScore += 30;
    rulesTriggered.push("HIGH_FREQUENCY");
  }

  return {
    decision: riskScore >= 30 ? "FLAG" : "ALLOW",
    riskScore,
    rulesTriggered
  };
};
