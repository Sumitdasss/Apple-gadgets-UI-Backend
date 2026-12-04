import { createClient } from "redis";

const store = globalThis;

function createRedis() {
  const client = createClient({
    url: process.env.REDIS_URL,
    disableOfflineQueue: true, // disconnected থাকলে সাথে সাথে fail
    socket: {
      connectTimeout: 3000,
      // ২ বার চেষ্টা করে থেমে যাবে
      reconnectStrategy: (retries) => (retries >= 2 ? false : 500),
    },
  });

  client.on("error", (err) => {
    console.error("Redis error:", err.message);
  });

  return client;
}

export async function getRedis() {
  let client = store.redis;

  // client না থাকলে বা পুরোপুরি বন্ধ হলে নতুন বানাবে
  if (!client || !client.isOpen) {
    client = createRedis();
    store.redis = client;
    store.redisConnect = client.connect().catch(() => null);
  }

  await store.redisConnect;

  return client.isReady ? client : null;
}