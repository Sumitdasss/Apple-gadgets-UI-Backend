
import { createClient } from "redis";

// ============================================
// REDIS GLOBAL SINGLETON
// ============================================

const store = globalThis;

if (!store.redisState) {
  store.redisState = {
    client: null,
    connectPromise: null,
    retryAfter: 0,
  };
}

const state = store.redisState;

// ============================================
// CREATE REDIS CLIENT
// ============================================

function createRedis() {
  const client = createClient({
    url: process.env.REDIS_URL,

    disableOfflineQueue: true,

    socket: {
      connectTimeout: 5000,

      reconnectStrategy: (retries) => {
        if (retries >= 2) {
          return new Error("Redis reconnect limit reached");
        }

        return 500;
      },
    },
  });

  client.on("error", (err) => {
    console.error("Redis error:", err.message);
  });

  client.on("ready", () => {
    console.log("Redis connection ready");
  });

  client.on("end", () => {
    console.log("Redis connection ended");
  });

  return client;
}

// ============================================
// GET REDIS CONNECTION
// ============================================

export async function getRedis() {
  try {
    if (!process.env.REDIS_URL) {
      return null;
    }

    // Already connected
    if (state.client?.isReady) {
      return state.client;
    }

    // Another request is connecting
    if (state.connectPromise) {
      return await state.connectPromise;
    }

    // Prevent rapid repeated connection attempts
    if (Date.now() < state.retryAfter) {
      return null;
    }

    state.connectPromise = (async () => {
      try {
        // Reuse existing client if it is still open
        if (state.client?.isOpen) {
          return null;
        }

        state.client = createRedis();

        await state.client.connect();

        if (!state.client.isReady) {
          return null;
        }

        state.retryAfter = 0;

        return state.client;

      } catch (error) {
        console.error(
          "Redis connection failed:",
          error.message
        );

        state.retryAfter = Date.now() + 5000;

        return null;

      } finally {
        state.connectPromise = null;
      }
    })();

    return await state.connectPromise;

  } catch (error) {
    console.error("GET REDIS ERROR:", error.message);
    return null;
  }
}
