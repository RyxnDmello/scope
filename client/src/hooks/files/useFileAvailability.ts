import { useSyncExternalStore } from "react";

import useClient from "@hooks/useClient";

export default function useFileAvailability(
  fileId?: string,
  projectId?: string,
) {
  const client = useClient();

  useSyncExternalStore(
    client.watchMutations,
    client.getMutationEpoch,
    client.getMutationEpoch,
  );

  return {
    unavailable: fileId
      ? client.isFileUnavailable(fileId)
      : projectId
        ? client.isProjectUnavailable(projectId)
        : false,
    pending: fileId ? client.isFilePending(fileId) : false,
  };
}
