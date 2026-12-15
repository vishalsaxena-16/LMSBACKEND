import Redis from "ioredis";

const redisClient = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  retryStrategy: () => null, // Don't block requests if Redis is offline
});

let hasLoggedError = false;

redisClient.on("error", (err) => {
  if (!hasLoggedError) {
    console.warn("Redis unavailable, falling back to database:", err.message);
    hasLoggedError = true;
  }
});

redisClient.on("connect", () => {
  hasLoggedError = false;
  console.log("Redis connected successfully");
});

const getCache = async (key) => {
  try {
    if (redisClient.status !== "ready") {
      await redisClient.connect();
    }
    const cached = await redisClient.get(key);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    return null;
  }
};

const setCache = async (key, data, ttlSeconds = 300) => {
  try {
    if (redisClient.status !== "ready") {
      await redisClient.connect();
    }
    await redisClient.set(key, JSON.stringify(data), "EX", ttlSeconds);
  } catch (error) {
    // Skip caching if Redis is offline
  }
};

const deleteCache = async (key) => {
  try {
    if (redisClient.status !== "ready") {
      await redisClient.connect();
    }
    await redisClient.del(key);
  } catch (error) {
    // Skip invalidation if Redis is offline
  }
};

export { redisClient, getCache, setCache, deleteCache };
