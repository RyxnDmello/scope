import { Router } from "express";

import {
  _get,
  _ask,
  _list,
  _patch,
  _remove,
  _upload,
  _replace,
} from "@controllers/file.controller";

import origin from "@middlewares/origin.middleware";
import validator from "@middlewares/validator.middleware";
import authorize from "@middlewares/authorize.middleware";
import { admitAsk, askLimiter } from "@middlewares/ask.middleware";
import authorizeReplacement from "@middlewares/replacement.middleware";
import { jsonCredentials, optionalJson } from "@middlewares/json.middleware";
import {
  admitUpload,
  bufferUpload,
  uploadLimiter,
} from "@middlewares/upload.middleware";

import {
  emptySchema,
  listFilesSchema,
  patchFileSchema,
  fileParamsSchema,
} from "@validators/file/fields";
import askValidator from "@validators/rag/ask.validator";

/**
 * Defines seven authenticated metadata, index-only ingestion and Ask APIs.
 *
 * Upload authorization and admission precede in-memory multipart buffering.
 */
const router = Router();

const emptyQuery = validator("query", emptySchema);
const fileParams = validator("params", fileParamsSchema);
const noBody = validator("body", emptySchema.optional());

router.use(authorize);

router.patch(
  "/:fileId/replace",
  origin,
  fileParams,
  emptyQuery,
  uploadLimiter,
  authorizeReplacement,
  admitUpload,
  bufferUpload,
  _replace,
);

router.post(
  "/:fileId/ask",
  origin,
  askLimiter,
  fileParams,
  emptyQuery,
  jsonCredentials,
  askValidator,
  admitAsk,
  _ask,
);

router
  .get("/", validator("query", listFilesSchema), _list)
  .post(
    "/",
    origin,
    emptyQuery,
    uploadLimiter,
    admitUpload,
    bufferUpload,
    _upload,
  );

router
  .get("/:fileId", fileParams, emptyQuery, noBody, _get)
  .patch(
    "/:fileId",
    origin,
    fileParams,
    emptyQuery,
    jsonCredentials,
    validator("body", patchFileSchema),
    _patch,
  )
  .delete(
    "/:fileId",
    origin,
    fileParams,
    emptyQuery,
    optionalJson,
    noBody,
    _remove,
  );

export default router;
