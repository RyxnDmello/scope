import type { RequestHandler } from "express";

import { pingMongo } from "@config/mongo.config";
import { pingQdrant } from "@config/qdrant.config";

import ApiError from "@errors/ApiError";

/**
 * Checks MongoDB and Qdrant readiness with bounded dependency operations.
 *
 * @param _req - The unused request.
 * @param res - The response receiving public dependency status.
 * @returns A promise that resolves after sending the readiness response.
 * @throws An ApiError if either dependency check fails.
 */
export const _health: RequestHandler = async (_req, res) => {
  const results = await Promise.allSettled([pingMongo(), pingQdrant()]);

  if (results.some((result) => result.status === "rejected")) {
    throw new ApiError("Service unavailable", "SERVICE_UNAVAILABLE");
  }

  res.json({
    status: "healthy",
    services: { mongodb: "connected", qdrant: "connected" },
  });
};
