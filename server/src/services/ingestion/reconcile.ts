import { Types } from "mongoose";

import File from "@models/file.model";

import vectorService from "@services/vector.service";
import { authorizeMembership, membershipFilter } from "@services/file/inspect";

import { RECONCILIATION_LIMIT } from "@constants/ingestion";

/**
 * Recovers a globally bounded mixed-membership set before startup.
 *
 * Unknown writes remain quarantined; no count/delete can fence a delayed upsert.
 */
const reconcile = async () => {
  const interrupted = await File.find({
    status: "processing",
  })
    .limit(RECONCILIATION_LIMIT + 1)
    .lean({
      versionKey: false,
    });

  if (interrupted.length > RECONCILIATION_LIMIT) {
    throw new Error("Ingestion reconciliation requires operator review");
  }

  for (const file of interrupted) {
    if (
      !(file._id instanceof Types.ObjectId) ||
      !(file.user instanceof Types.ObjectId) ||
      !(file.revisionId instanceof Types.ObjectId) ||
      typeof file.recoveryRequired !== "boolean" ||
      !(file.updatedAt instanceof Date) ||
      !Number.isFinite(file.updatedAt.getTime())
    ) {
      throw new Error("Invalid interrupted canonical state");
    }

    await authorizeMembership(file);

    const filter = {
      _id: file._id,
      user: file.user,
      ...membershipFilter(file.project),
      revisionId: file.revisionId,
      status: "processing" as const,
      recoveryRequired: file.recoveryRequired,
      updatedAt: file.updatedAt,
    };

    const result = await File.updateOne(
      filter,
      {
        $set: {
          status: "failed",
          updatedAt: new Date(
            Math.max(Date.now(), file.updatedAt.getTime() + 1),
          ),
        },
      },
      {
        runValidators: true,
        timestamps: false,
      },
    );

    if (
      !result.acknowledged ||
      result.matchedCount !== 1 ||
      result.modifiedCount !== 1
    ) {
      throw new Error("Interrupted ingestion recovery unavailable");
    }

    if (!file.recoveryRequired) {
      await vectorService.deletePoints({
        userId: file.user.toHexString(),
        fileId: file._id.toHexString(),
        revisionId: file.revisionId.toHexString(),
      });
    }
  }

  const uncertainty = await File.exists({
    recoveryRequired: true,
  });

  if (uncertainty) {
    throw new Error("Uncertain ingestion requires approved operator recovery");
  }
};

export default reconcile;
