import File from "@models/file.model";

import vectorService from "@services/vector.service";

import { RECONCILIATION_LIMIT } from "@constants/ingestion";

/**
 * Recovers a bounded set of interrupted ingestion records before startup.
 *
 * Unknown remote writes block startup; deletion/count cannot fence a delayed upsert.
 *
 * @returns A promise that resolves after confirmed safe revision cleanup.
 * @throws An error when the recovery bound, a guard or remote uncertainty blocks startup.
 */
const reconcile = async () => {
  const interrupted = await File.find({
    project: null,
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
    const filter = {
      _id: file._id,
      user: file.user,
      project: null,
      revisionId: file.revisionId,
      status: "processing" as const,
    };

    const result = await File.updateOne(
      filter,
      {
        $set: {
          status: "failed",
        },
      },
      {
        runValidators: true,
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
    project: null,
    recoveryRequired: true,
  });

  if (uncertainty) {
    throw new Error("Uncertain ingestion requires approved operator recovery");
  }
};

export default reconcile;
