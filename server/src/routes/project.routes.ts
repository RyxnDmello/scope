import { Router } from "express";

import {
  _get,
  _ask,
  _list,
  _patch,
  _create,
  _upload,
  _remove,
  _listFiles,
  _authorizeUpload,
} from "@controllers/project.controller";

import origin from "@middlewares/origin.middleware";

import authorize from "@middlewares/authorize.middleware";
import validator from "@middlewares/validator.middleware";
import { admitAsk, askLimiter } from "@middlewares/ask.middleware";
import { jsonCredentials, optionalJson } from "@middlewares/json.middleware";

import {
  admitUpload,
  bufferUpload,
  uploadLimiter,
} from "@middlewares/upload.middleware";

import askValidator from "@validators/rag/ask.validator";
import { emptySchema, listFilesSchema } from "@validators/file/fields";

import {
  patchProjectSchema,
  projectParamsSchema,
  createProjectSchema,
} from "@validators/project/fields";

/** Defines private Project metadata, direct member uploads and shared Ask. */
const router = Router();
const emptyQuery = validator("query", emptySchema);
const params = validator("params", projectParamsSchema);
const noBody = validator("body", emptySchema.optional());

router.use(authorize);

router.post(
  "/:projectId/ask",
  origin,
  askLimiter,
  params,
  emptyQuery,
  jsonCredentials,
  askValidator,
  admitAsk,
  _ask,
);

router
  .get("/", validator("query", listFilesSchema), noBody, _list)
  .post(
    "/",
    origin,
    emptyQuery,
    jsonCredentials,
    validator("body", createProjectSchema),
    _create,
  );

router
  .get(
    "/:projectId/files",
    params,
    validator("query", listFilesSchema),
    noBody,
    _listFiles,
  )
  .post(
    "/:projectId/files",
    origin,
    params,
    emptyQuery,
    uploadLimiter,
    _authorizeUpload,
    admitUpload,
    bufferUpload,
    _upload,
  );

router
  .get("/:projectId", params, emptyQuery, noBody, _get)
  .patch(
    "/:projectId",
    origin,
    params,
    emptyQuery,
    jsonCredentials,
    validator("body", patchProjectSchema),
    _patch,
  )
  .delete(
    "/:projectId",
    origin,
    params,
    emptyQuery,
    optionalJson,
    noBody,
    _remove,
  );

export default router;
