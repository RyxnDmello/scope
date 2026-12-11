import type { RequestHandler } from "express";

import ApiError from "@errors/ApiError";

/**
 * Forwards a safe 404 for requests that do not match a public route.
 */
const notFound: RequestHandler = (_req, _res, next) =>
  next(new ApiError("Route not found", "NOT_FOUND"));

export default notFound;
