import { Types } from "mongoose";

import File, { type FileSchema } from "@models/file.model";

import processRevision from "@services/ingestion/processRevision";
import vectorService from "@services/vector.service";

import { fileNameSchema, descriptionSchema } from "@validators/file/fields";

import type { DocumentUpload } from "@type/file";

import type { Operation } from "@utils/operation";

import ApiError from "@errors/ApiError";

import {
  authorizeMembership,
  identityFilter,
  membershipFilter,
  validateMembership,
} from "./inspect.ts";
import { withFileLock } from "./lock.ts";

/**
 * Validates eligibility without repairing canonical content or membership.
 *
 * @param userId - Authenticated canonical owner.
 * @param fileId - Validated normalized file identity.
 * @returns An owned ready or recovery-safe failed canonical snapshot.
 * @throws Safe not-found, busy, not-ready, cleanup or state errors.
 */
export const inspectReplacement = async (userId: string, fileId: string) => {
  let file;

  try {
    file = await File.findOne(identityFilter(userId, fileId))
      .read("primary")
      .maxTimeMS(5000)
      .lean();
  } catch {
    throw new ApiError("File state unavailable", "SERVICE_UNAVAILABLE");
  }

  if (!file) {
    throw new ApiError("File not found", "FILE_NOT_FOUND");
  }

  validateMembership(file);

  if (
    !(file._id instanceof Types.ObjectId) ||
    file._id.toHexString() !== fileId ||
    !(file.user instanceof Types.ObjectId) ||
    file.user.toHexString() !== userId ||
    !(file.revisionId instanceof Types.ObjectId) ||
    !["processing", "ready", "failed", "deleting"].includes(file.status) ||
    typeof file.recoveryRequired !== "boolean" ||
    !["application/pdf", "text/plain"].includes(file.mimeType) ||
    !Number.isSafeInteger(file.sizeBytes) ||
    file.sizeBytes < 1 ||
    !fileNameSchema.safeParse(file.name).success ||
    !descriptionSchema.safeParse(file.description).success ||
    !(file.createdAt instanceof Date) ||
    !Number.isFinite(file.createdAt.getTime()) ||
    !(file.updatedAt instanceof Date) ||
    !Number.isFinite(file.updatedAt.getTime())
  ) {
    throw new ApiError("File state unavailable", "SERVICE_UNAVAILABLE");
  }

  await authorizeMembership(file);

  if (file.status === "processing") {
    throw new ApiError("File is busy", "FILE_BUSY");
  }

  if (file.status === "deleting") {
    throw new ApiError("File is not ready", "FILE_NOT_READY");
  }

  if (file.recoveryRequired) {
    throw new ApiError(
      "File requires confirmed recovery",
      "FILE_CLEANUP_FAILED",
    );
  }

  return file;
};

/**
 * Retains an observed-state fence across failed-to-processing retry cycles.
 *
 * @param file - The canonical snapshot observed before the transition.
 * @returns The exact identity, membership, revision and lifecycle write filter.
 */
const transitionFilter = (file: FileSchema) => ({
  _id: file._id,
  user: file.user,
  ...membershipFilter(file.project),
  revisionId: file.revisionId,
  status: file.status,
  recoveryRequired: file.recoveryRequired,
  updatedAt: file.updatedAt,
});

/**
 * Confirms the exact owned transition, including lost acknowledgement outcomes.
 *
 * @param file - The canonical snapshot used to fence the conditional write.
 * @param changes - Lifecycle or content metadata changes for this transition.
 * @returns The confirmed canonical snapshot after parent authorization.
 * @throws A safe error if the expected transition or membership is unconfirmed.
 */
const transition = async (file: FileSchema, changes: Partial<FileSchema>) => {
  const updatedAt = new Date(
    Math.max(Date.now(), file.updatedAt.getTime() + 1),
  );
  const expected = { ...file, ...changes, updatedAt };

  try {
    await File.updateOne(
      transitionFilter(file),
      { $set: { ...changes, updatedAt } },
      { runValidators: true, timestamps: false, maxTimeMS: 5000 },
    );
  } catch {
    // A thrown/lost acknowledgement grants no authority without exact readback.
  }

  let current;

  try {
    current = await File.findOne({
      ...transitionFilter(expected),
      mimeType: expected.mimeType,
      sizeBytes: expected.sizeBytes,
      name: expected.name,
      description: expected.description,
      createdAt: expected.createdAt,
    })
      .read("primary")
      .readConcern("majority")
      .maxTimeMS(5000)
      .lean();
  } catch {
    throw new ApiError(
      "File transition could not be confirmed",
      "SERVICE_UNAVAILABLE",
    );
  }

  if (!current) {
    throw new ApiError(
      "File transition could not be confirmed",
      "SERVICE_UNAVAILABLE",
    );
  }

  await authorizeMembership(current);

  return current;
};

/**
 * Destroys R1 before rotating the same canonical file and processing new bytes.
 *
 * The lock and caller-owned upload lease remain held through all awaited work.
 * Unconfirmed transitions are left unavailable for exact startup recovery.
 *
 * @param userId - Authenticated owner.
 * @param fileId - Validated normalized file identity.
 * @param upload - Complete validated memory-only bytes.
 * @param operation - Existing server-owned upload deadline.
 * @returns The existing public DTO for confirmed ready R2.
 * @throws A safe failure without restoring old content.
 */
const replace = async (
  userId: string,
  fileId: string,
  upload: DocumentUpload,
  operation: Operation,
) =>
  withFileLock(userId + ":" + fileId, async () => {
    operation.check();
    const original = await inspectReplacement(userId, fileId);
    operation.check();

    const processing = await transition(original, { status: "processing" });

    try {
      operation.check();
      await authorizeMembership(processing);
      operation.check();

      await vectorService.deletePoints({
        userId,
        fileId,
        revisionId: original.revisionId.toHexString(),
      });

      operation.check();
      await authorizeMembership(processing);
      operation.check();
      await vectorService.confirmFileAbsent({ userId, fileId });
      operation.check();
      await authorizeMembership(processing);
      operation.check();
    } catch (error) {
      try {
        await transition(processing, { status: "failed" });
      } catch {
        throw new ApiError(
          "File cleanup requires confirmation",
          "FILE_CLEANUP_FAILED",
        );
      }

      throw error;
    }

    const revisionId = new Types.ObjectId();
    const rotated = await transition(processing, {
      revisionId,
      mimeType: upload.mimeType,
      sizeBytes: upload.bytes.length,
    });

    // No compensation using R1 after rotation, including ambiguous rotation.
    return processRevision(
      { userId, fileId: rotated._id, revisionId, project: rotated.project },
      upload,
      operation,
    );
  });

export default replace;
