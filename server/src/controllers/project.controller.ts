import type { RequestHandler } from "express";

import inspect from "@services/project/inspect";
import projectService from "@services/project.service";
import ingestionService from "@services/ingestion.service";

import { authenticatedIdentity } from "@type/auth";

import { validatedInput } from "@middlewares/validator.middleware";
import { uploadLease, releaseUpload } from "@middlewares/upload.middleware";

import { askSchema } from "@validators/rag/ask.validator";
import { listFilesOutputSchema } from "@validators/file/fields";

import {
  patchProjectSchema,
  projectParamsSchema,
  createProjectSchema,
} from "@validators/project/fields";

import createAskHandler from "@utils/askTransport";

/** Adapts complete Project Ask through the same lease-owned SSE path as File Ask. */
export const _ask = createAskHandler(async (res, operation) => {
  const { uid } = authenticatedIdentity(res);

  const { projectId } = validatedInput(res, projectParamsSchema, "params");

  const { question } = validatedInput(res, askSchema);

  return projectService.ask(uid, projectId, question, operation);
});

/** Lists the authenticated owner's project metadata. */
export const _list: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const input = validatedInput(res, listFilesOutputSchema, "query");

  res.json(await projectService.list(uid, input));
};

/** Creates a project from strict transformed metadata. */
export const _create: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const input = validatedInput(res, createProjectSchema);

  res.status(201).json(await projectService.create(uid, input));
};

/** Returns one owned project without exposing foreign existence. */
export const _get: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const { projectId } = validatedInput(res, projectParamsSchema, "params");

  res.json(await projectService.get(uid, projectId));
};

/** Changes only allowlisted project metadata. */
export const _patch: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const { projectId } = validatedInput(res, projectParamsSchema, "params");

  const input = validatedInput(res, patchProjectSchema);

  res.json(await projectService.patch(uid, projectId, input));
};

/** Confirms empty-only parent deletion before returning 204. */
export const _remove: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const { projectId } = validatedInput(res, projectParamsSchema, "params");

  await projectService.remove(uid, projectId);

  res.status(204).end();
};

/** Returns all-state metadata within an owned parent's exact membership. */
export const _listFiles: RequestHandler = async (_, res) => {
  const { uid } = authenticatedIdentity(res);

  const { projectId } = validatedInput(res, projectParamsSchema, "params");

  const input = validatedInput(res, listFilesOutputSchema, "query");

  res.json(await projectService.listFiles(uid, projectId, input));
};

/** Rejects missing/foreign parents before allocating an upload lease or buffer. */
export const _authorizeUpload: RequestHandler = async (_, res, next) => {
  const { uid } = authenticatedIdentity(res);

  const { projectId } = validatedInput(res, projectParamsSchema, "params");

  await inspect(uid, projectId);

  next();
};

/** Awaits shared ingestion and releases admission even after a disconnect. */
export const _upload: RequestHandler = async (req, res) => {
  const { uid } = authenticatedIdentity(res);

  const { projectId } = validatedInput(res, projectParamsSchema, "params");

  const lease = uploadLease(res);

  lease.pending = true;

  try {
    lease.operation.check();

    const input = ingestionService.validateUpload(req.file, req.body);

    const result = await projectService.upload(
      uid,
      projectId,
      input,
      lease.operation,
    );

    if (!res.destroyed) {
      res.status(201).json(result);
    }
  } finally {
    releaseUpload(req, res);
  }
};
