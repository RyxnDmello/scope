import type { ScopeClient } from "@services/http/client";

import { fileKeys, projectKeys } from "@config/query.config";

export const invalidateFile = async (
  client: ScopeClient,
  generation: number,
  fileId: string,
  projectId?: string | null,
) => {
  if (client.store.getState().sessionGeneration !== generation) {
    return;
  }

  const keys = [
    ...(projectId
      ? [
          projectKeys.members(generation, projectId),
          projectKeys.detail(generation, projectId),
        ]
      : projectId === null
        ? [fileKeys.lists(generation)]
        : [fileKeys.lists(generation), projectKeys.scope(generation)]),
    fileKeys.detail(generation, fileId),
  ];

  await Promise.all(
    keys.map((queryKey) => client.queryClient.invalidateQueries({ queryKey })),
  );
};

export const cancelFileReads = async (
  client: ScopeClient,
  generation: number,
  fileId: string,
  projectId?: string | null,
) => {
  await client.queryClient.cancelQueries({
    queryKey: fileKeys.detail(generation, fileId),
  });

  await client.queryClient.cancelQueries({
    queryKey: projectId
      ? projectKeys.members(generation, projectId)
      : fileKeys.lists(generation),
  });
};
