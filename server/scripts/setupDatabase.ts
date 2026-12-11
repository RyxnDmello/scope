import mongoose from "mongoose";

import connectMongo from "@config/mongo.config";

import User from "@models/user.model";
import Session from "@models/session.model";

/**
 * Creates model-owned collections and indexes only when explicitly requested.
 *
 * Existing indexes are never dropped or synchronized. Incompatible definitions
 * fail safely and require an intentional operator migration.
 */
try {
  await connectMongo();

  await User.createCollection();
  await Session.createCollection();

  await User.createIndexes();
  await Session.createIndexes();

  const differences = await Promise.all([
    User.diffIndexes(),
    Session.diffIndexes(),
  ]);

  if (differences.some((difference) => difference.toCreate.length > 0)) {
    throw new Error("Required indexes unavailable");
  }

  console.info("MongoDB model indexes ready");
} catch {
  console.error(
    "MongoDB setup failed; check connectivity and index compatibility",
  );
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
