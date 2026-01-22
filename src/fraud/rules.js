module.exports = [
  {
    name: "HIGH_FREQUENCY",
    description: "Too many requests in short time",
    score: 30,
    check: async ({ requestCount }) => {
      return requestCount > 50;
    },
  },
  {
    name: "IP_MISSING",
    description: "IP address not present",
    score: 20,
    check: async ({ ip }) => {
      return !ip;
    },
  },
];
