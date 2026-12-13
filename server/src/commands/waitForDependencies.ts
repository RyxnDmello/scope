import { setTimeout as delay } from "node:timers/promises";

import mongoose from "mongoose";

import qdrant from "@config/qdrant.config";
import connectMongo from "@config/mongo.config";

/**
 * Waits for transport and writable-primary readiness without requiring indexes.
 *
 * This operator command never initializes schema or calls the AI provider.
 * The hard deadline also bounds a stalled dependency or disconnect operation.
 */
const deadline = setTimeout(() => {
  console.error("Dependencies unavailable after 120 seconds");
  process.exit(1);
}, 120000);

try {
  let ready = false;

  while (!ready) {
    const results = await Promise.allSettled([
      connectMongo(),
      qdrant.getCollections(),
    ]);

    ready = results.every((result) => result.status === "fulfilled");

    if (!ready) {
      await delay(1000);
    }
  }

  console.info("MongoDB replica-set primary and Qdrant transport ready");
} catch {
  console.error("Dependency readiness failed");
  process.exitCode = 1;
} finally {
  try {
    await mongoose.disconnect();
  } catch {
    console.error("Dependency readiness disconnect failed");
    process.exitCode = 1;
  } finally {
    clearTimeout(deadline);
  }
}
