import type { Server } from "node:http";

import mongoose from "mongoose";

export let stopping = false;

/**
 * Closes HTTP and MongoDB resources within a ten-second deadline.
 *
 * Repeated shutdown requests leave the first cleanup attempt in progress.
 *
 * @param server - The listener, if startup reached the listening step.
 * @param failed - Whether startup or listener failure triggered cleanup.
 * @returns A promise that resolves after cleanup; failure sets a nonzero exit code.
 */
const shutdown = async (server: Server | undefined, failed = false) => {
  if (stopping) {
    return;
  }

  stopping = true;

  const deadline = setTimeout(() => {
    server?.closeAllConnections();
    process.exit(1);
  }, 10000);

  deadline.unref();

  try {
    if (server) {
      await new Promise<void>((resolve, reject) =>
        server?.close((error) => (error ? reject(error) : resolve())),
      );
    }

    await mongoose.disconnect();
    process.exitCode = failed ? 1 : 0;
  } catch {
    process.exitCode = 1;
  } finally {
    clearTimeout(deadline);
  }
};

export default shutdown;
