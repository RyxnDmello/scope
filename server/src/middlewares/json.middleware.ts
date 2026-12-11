import type { RequestHandler } from "express";

import ApiError from "@errors/ApiError";

/** Reject non-JSON bodies before validators; empty cookie mutations may omit Content-Type. */
export const jsonCredentials: RequestHandler = (req, _res, next) => {
  if (!req.is("application/json")) {
    return next(new ApiError("JSON body required", "BAD_REQUEST"));
  }

  next();
};

/** Allows an empty cookie mutation while rejecting non-JSON request bodies. */
export const optionalJson: RequestHandler = (req, _res, next) => {
  const length = req.get("Content-Length");

  if (
    (req.get("Transfer-Encoding") || (length && length !== "0")) &&
    !req.is("application/json")
  ) {
    return next(new ApiError("JSON body required", "BAD_REQUEST"));
  }

  next();
};
