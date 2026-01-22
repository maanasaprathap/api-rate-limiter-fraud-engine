const redis = require("../config/redis");

const LIMIT = Number(process.env.API_RATE_LIMIT || 5);

module.exports = async (req, res, next) => {
  const apiKey = req.apiKey;
  const key = `rate:${apiKey}`;

  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, 60);
  }

  if (count > LIMIT) {
    return res.status(429).json({
      status: "FAIL",
      message: "Rate limit exceeded"
    });
  }

  next();
};
