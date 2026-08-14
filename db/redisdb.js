import { createClient } from "redis";

const redis = createClient({
  url: process.env.REDIS_URL
});

redis.on("error", (error) => {
  console.log("Redis Error:", error.message);
});

const connectRedis = async () => {
  try {
    await redis.connect();
    console.log("Redis connected");
  } catch (error) {
    console.log("Redis connection failed:", error.message);
    process.exit(1);
  }
};

export { redis, connectRedis };