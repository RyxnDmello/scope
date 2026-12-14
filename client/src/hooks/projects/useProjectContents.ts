import { useCallback, useSyncExternalStore } from "react";

import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";
import { projectKeys } from "@config/query.config";
import type { FilePage } from "@validators/file.validator";

const unknownContents = () => undefined;

// Observe existing complete member reads; never fetch a member list for an icon.
export default function useProjectContents(projectId: string) {
  const client = useClient();
  const generation = useAuthStore((state) => state.sessionGeneration);
  const cache = client.queryClient.getQueryCache();
  const subscribe = useCallback(
    (notify: () => void) =>
      cache.subscribe(({ query }) => {
        const key = query.queryKey;
        if (
          key[0] === "private" &&
          key[1] === generation &&
          key[2] === "projects" &&
          key[3] === "members" &&
          key[4] === projectId
        ) {
          notify();
        }
      }),
    [cache, generation, projectId],
  );
  const snapshot = useCallback(() => {
    const state = client.queryClient.getQueryState<FilePage>(
      projectKeys.members(generation, projectId),
    );
    const page = state?.data;
    if (
      state?.status !== "success" ||
      state.isInvalidated ||
      !page ||
      page.offset !== 0 ||
      page.files.length !== page.total
    ) {
      return undefined;
    }
    return page.total > 0;
  }, [client, generation, projectId]);

  return useSyncExternalStore(subscribe, snapshot, unknownContents);
}
