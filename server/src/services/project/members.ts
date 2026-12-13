import File from "@models/file.model";

import ApiError from "@errors/ApiError";

/** Counts all canonical children and rejects inconsistent ownership. */
export const countMembers = async (userId: string, projectId: string) => {
  const total = await File.countDocuments({
    project: projectId,
  }).maxTimeMS(5000);

  const owned = await File.countDocuments({
    user: userId,
    project: projectId,
  }).maxTimeMS(5000);

  if (total !== owned) {
    throw new ApiError("Project membership unavailable", "SERVICE_UNAVAILABLE");
  }

  return total;
};
