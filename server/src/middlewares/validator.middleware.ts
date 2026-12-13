import type { RequestHandler, Response } from "express";
import type { z } from "zod";

import ApiError from "@errors/ApiError";

import { VALIDATION_MESSAGES } from "@constants/validation";

const publicMessages = new Set<string>(Object.values(VALIDATION_MESSAGES));

type Target = "body" | "params" | "query";

/**
 * Creates a native Express adapter that stores only validated Zod outputs.
 *
 * @template S - The Zod schema owning the input/output contract.
 * @param target - The body, params or query boundary to validate.
 * @param schema - The schema used to parse untrusted request data.
 * @returns Middleware that continues or forwards a safe validation error.
 * @example
 * const emptyQuery = validator("query", z.strictObject({}));
 */
const validator =
  <S extends z.ZodType>(target: Target, schema: S): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const firstMessage = result.error.issues[0]?.message;
      const hasUnknownFields = result.error.issues.some(
        (issue) => issue.code === "unrecognized_keys",
      );
      const message =
        !hasUnknownFields && firstMessage && publicMessages.has(firstMessage)
          ? firstMessage
          : "Invalid request data";

      return next(new ApiError(message, "VALIDATION_ERROR"));
    }

    res.locals.validated = { ...res.locals.validated, [target]: result.data };
    next();
  };

/**
 * Reads the adapter's parsed output and safely narrows unknown locals.
 *
 * @template S - The schema defining the parsed output.
 * @param res - The response containing validated request locals.
 * @param schema - The schema used to narrow the stored output.
 * @param target - The validated request boundary, defaulting to body.
 * @returns The schema-typed parsed input.
 * @throws A ZodError if the required validator has not supplied valid data.
 */
export const validatedInput = <S extends z.ZodType>(
  res: Response,
  schema: S,
  target: Target = "body",
): z.output<S> => schema.parse(res.locals.validated?.[target]);

export default validator;
