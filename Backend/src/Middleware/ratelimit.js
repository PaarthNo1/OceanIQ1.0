
const redisclient = require('../database/redis1')

const MAX_REQ = 60;       
const WINDOW_SIZE = 3600; 

const rateLimiter = async (req, res, next) => {
  try {
    const key = req.ip;
    const current_time = Math.floor(Date.now() / 1000);

    
    const window_start = current_time - WINDOW_SIZE;
    await redisclient.zRemRangeByScore(key, 0, window_start);

    
    const numberOfReq = await redisclient.zCard(key);

    if (numberOfReq >= MAX_REQ) {
      return res.status(429).send("Rate limit exceeded. Try again later.");
    }

    await redisclient.zAdd(key, [{ score: current_time, value: current_time.toString() }]);

    await redisclient.expire(key, WINDOW_SIZE);

    next();
  } catch (err) {
    console.error("Rate limiter error:", err.message);
    res.status(500).send("Internal server error");
  }
};

module.exports = rateLimiter;
