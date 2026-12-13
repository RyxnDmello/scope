import type { RequestHandler } from "express";

import { authenticatedIdentity } from "@type/auth";

import { inspectReplacement } from "@services/file/replace";

import { validatedInput } from "@middlewares/validator.middleware";

import { fileParamsSchema } from "@validators/file/fields";

/**
 * Checks owned replacement eligibility before buffering multipart bytes.
 *
 * The service repeats this inspection under the existing file mutation lock.
 *
 * @param _ - The incoming request; the file identifier is already validated.
 * @param res - The response holding authenticated identity and validated locals.
 * @param next - Continues to upload admission after eligibility is confirmed.
 * @throws A safe authorization, lifecycle or state-confirmation error.
 */
const authorizeReplacement: RequestHandler = async (_, res, next) => {
  const { uid } = authenticatedIdentity(res);

  const { fileId } = validatedInput(res, fileParamsSchema, "params");

  await inspectReplacement(uid, fileId);

  next();
};

export default authorizeReplacement;
