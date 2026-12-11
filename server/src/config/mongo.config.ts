import mongoose from "mongoose";

import env from "@constants/environment";

/**
 * Checks the active MongoDB connection with a bounded admin ping.
 *
 * @throws An error if the connection is absent or the ping fails.
 */
export const pingMongo = async () => {
  const db = mongoose.connection.db;

  if (mongoose.connection.readyState !== 1 || !db) {
    throw new Error("MongoDB unavailable");
  }

  await db.admin().command({
    ping: 1,
    maxTimeMS: 5000,
  });
};

/**
 * Connects MongoDB and requires a writable replica-set primary.
 *
 * Enables transaction propagation and disables implicit schema/index writes.
 *
 * @returns A promise that resolves after connection and readiness checks.
 * @throws An error if MongoDB is unavailable or cannot support transactions.
 */
const connectMongo = async () => {
  mongoose.set("transactionAsyncLocalStorage", true);

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(env.MONGODB.MONGODB_URI, {
      autoIndex: false,
      autoCreate: false,
      bufferCommands: false,
      socketTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      serverSelectionTimeoutMS: 5000,
    });
  }

  await pingMongo();

  const hello = await mongoose.connection.db?.admin().command({
    hello: 1,
    maxTimeMS: 5000,
  });

  if (
    !hello ||
    hello.isWritablePrimary !== true ||
    typeof hello.setName !== "string" ||
    !hello.setName
  ) {
    throw new Error("MongoDB replica set is not ready");
  }
};

export default connectMongo;
