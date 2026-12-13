import { Types } from "mongoose";

import File, { type FileSchema } from "@models/file.model";
import Project from "@models/project.model";

import { identityFilter, validateMembership } from "@services/file/inspect";
import { projectFilter } from "@services/project/inspect";

import { fileNameSchema, objectIdSchema } from "@validators/file/fields";

import type { AskSelector, AuthorizedFile, AuthorizedScope } from "@type/rag";
import type { Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

const projection = {
  _id: 1,
  user: 1,
  project: 1,
  status: 1,
  recoveryRequired: 1,
  revisionId: 1,
  name: 1,
  mimeType: 1,
};

/** Checks the deadline before constructing each bounded canonical read. */
const readLimit = (operation: Operation) => {
  operation.check();

  return Math.max(1, Math.min(5000, operation.remaining()));
};

/** Keeps inconsistent canonical details out of the public response. */
const unavailable = () =>
  new ApiError("Ask scope unavailable", "SERVICE_UNAVAILABLE");

/** Authorizes the exact parent under the remaining request deadline. */
const parent = async (
  userId: string,
  projectId: string,
  kind: AskSelector["kind"],
  operation: Operation,
) => {
  const project = await Project.findOne(projectFilter(userId, projectId), {
    _id: 1,
    user: 1,
  })
    .maxTimeMS(readLimit(operation))
    .lean();

  operation.check();

  if (!project) {
    throw kind === "file"
      ? new ApiError("File not found", "FILE_NOT_FOUND")
      : new ApiError("Project not found", "PROJECT_NOT_FOUND");
  }

  if (
    !(project._id instanceof Types.ObjectId) ||
    !(project.user instanceof Types.ObjectId) ||
    project._id.toHexString() !== projectId ||
    project.user.toHexString() !== userId
  ) {
    throw unavailable();
  }
};

/** Canonical fields required by scope validation, independent of public DTOs. */
type ScopeRow = Pick<
  FileSchema,
  | "_id"
  | "user"
  | "project"
  | "status"
  | "recoveryRequired"
  | "revisionId"
  | "name"
  | "mimeType"
>;

/** Validates persisted types without treating missing membership as null. */
const descriptor = (file: ScopeRow, userId: string): AuthorizedFile => {
  validateMembership(file);

  if (
    !(file._id instanceof Types.ObjectId) ||
    !(file.user instanceof Types.ObjectId) ||
    file.user.toHexString() !== userId ||
    !(file.revisionId instanceof Types.ObjectId) ||
    !fileNameSchema.safeParse(file.name).success ||
    !["application/pdf", "text/plain"].includes(file.mimeType) ||
    !["processing", "ready", "failed", "deleting"].includes(file.status) ||
    typeof file.recoveryRequired !== "boolean"
  ) {
    throw unavailable();
  }

  return Object.freeze({
    id: file._id.toHexString(),
    projectId: file.project === null ? null : file.project.toHexString(),
    revisionId: file.revisionId.toHexString(),
    name: file.name,
    mimeType: file.mimeType,
  });
};

/**
 * Resolves one owned file or complete bounded project membership before AI work.
 *
 * @param userId - Authenticated canonical owner.
 * @param selector - Server-derived resource kind and identifier only.
 * @param operation - Request-owned cancellation and deadline.
 * @returns An immutable exact active-pair and membership snapshot.
 * @throws A safe error for inaccessible, unavailable or inconsistent scope.
 */
const resolveScope = async (
  userId: string,
  selector: AskSelector,
  operation: Operation,
): Promise<AuthorizedScope> => {
  operation.check();

  const owner = objectIdSchema.safeParse(userId);
  const kind = selector?.kind;
  const identifier = objectIdSchema.safeParse(
    kind === "file"
      ? selector.fileId
      : kind === "project"
        ? selector.projectId
        : null,
  );
  const keys =
    selector && typeof selector === "object" ? Object.keys(selector) : [];

  if (
    !owner.success ||
    !identifier.success ||
    keys.length !== 2 ||
    !keys.includes(kind === "file" ? "fileId" : "projectId")
  ) {
    throw new ApiError("Invalid Ask scope", "VALIDATION_ERROR");
  }

  const uid = owner.data;
  const id = identifier.data;

  if (kind === "project") {
    await parent(uid, id, kind, operation);
  }

  const rows = await File.find(
    kind === "file" ? identityFilter(uid, id) : { user: uid, project: id },
    projection,
  )
    .maxTimeMS(readLimit(operation))
    .sort({ _id: 1 })
    .limit(21)
    .lean();

  operation.check();

  if (kind === "file" && !rows.length) {
    throw new ApiError("File not found", "FILE_NOT_FOUND");
  }

  if (rows.length > (kind === "file" ? 1 : 20)) {
    throw unavailable();
  }

  const descriptors = rows.map((row) => descriptor(row, uid));

  if (
    new Set(descriptors.map((file) => file.id)).size !== descriptors.length ||
    descriptors.some((file) =>
      kind === "file" ? file.id !== id : file.projectId !== id,
    )
  ) {
    throw unavailable();
  }

  const projectId = kind === "project" ? id : descriptors[0]!.projectId;

  if (kind === "file" && projectId !== null) {
    await parent(uid, projectId, kind, operation);
  }

  if (kind === "project") {
    const foreign = await File.exists({
      project: id,
      user: { $ne: uid },
    }).maxTimeMS(readLimit(operation));

    operation.check();

    if (foreign) {
      throw unavailable();
    }
  }

  const files = descriptors.filter(
    (_, index) =>
      rows[index]!.status === "ready" &&
      rows[index]!.recoveryRequired === false,
  );

  if (!files.length) {
    throw kind === "file"
      ? new ApiError("File is not ready", "FILE_NOT_READY")
      : new ApiError("Project is not ready", "PROJECT_NOT_READY");
  }

  return Object.freeze({
    userId: uid,
    kind,
    projectId,
    files: Object.freeze(files),
  });
};

/**
 * Rechecks only selected identities, retaining snapshot names and membership.
 *
 * @param scope - Original frozen active-pair snapshot, never expanded here.
 * @param operation - Request-owned cancellation and deadline.
 * @throws A safe resource error if any selected file or parent is invalidated.
 */
export const recheckScope = async (
  scope: AuthorizedScope,
  operation: Operation,
) => {
  if (scope.projectId !== null) {
    await parent(scope.userId, scope.projectId, scope.kind, operation);
  }

  const rows = await File.find(
    {
      user: scope.userId,
      _id: { $in: scope.files.map((file) => file.id) },
    },
    projection,
  )
    .maxTimeMS(readLimit(operation))
    .limit(21)
    .lean();

  operation.check();

  const current = rows.map((row) => descriptor(row, scope.userId));

  if (
    current.length !== scope.files.length ||
    new Set(current.map((file) => file.id)).size !== current.length ||
    scope.files.some((file) => {
      const index = current.findIndex((item) => item.id === file.id);
      const item = current[index];

      return (
        !item ||
        item.projectId !== file.projectId ||
        item.revisionId !== file.revisionId ||
        item.mimeType !== file.mimeType ||
        rows[index]!.status !== "ready" ||
        rows[index]!.recoveryRequired !== false
      );
    })
  ) {
    throw new ApiError("File is not ready", "FILE_NOT_READY");
  }
};

export default resolveScope;
