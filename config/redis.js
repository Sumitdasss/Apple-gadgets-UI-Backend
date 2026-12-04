
import { createClient } from "redis";

const globalForRedis = globalThis;

let redis = globalForRedis.redis;
let connectPromise = globalForRedis.redisConnectPromise;

if (!redis) {
  redis = createClient({
    url: process.env.REDIS_URL,

    socket: {
      connectTimeout: 10000,
      reconnectStrategy: (retries) => {
        return Math.min(retries * 500, 5000);
      },
    },
  });

  redis.on("error", (err) => {
    console.error("Redis error:", err.message);
  });

  globalForRedis.redis = redis;
}

export async function getRedis() {
  if (redis.isReady) return redis;

  if (!connectPromise) {
    connectPromise = redis.connect().catch((error) => {
      connectPromise = null;
      globalForRedis.redisConnectPromise = null;
      throw error;
    });

    globalForRedis.redisConnectPromise = connectPromise;
  }

  await connectPromise;

  return redis;
}
