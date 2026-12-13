import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";

import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";

import fileService from "@services/file.service";

import { fileKeys } from "@config/query.config";

import { abortedError } from "@errors/ClientError";

import { cancelFileReads, invalidateFile } from "./reconcile";

export default function useRemoveFile(
  fileId: string,
  projectId?: string | null,
  onSuccess?: () => void,
) {
  const client = useClient();

  const mounted = useRef(true);

  const currentGeneration = useAuthStore((state) => state.sessionGeneration);

  const origin = useRef(currentGeneration);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const { mutateAsync, error, isPending } = useMutation({
    mutationFn: async () => {
      const generation = client.store.getState().sessionGeneration;

      origin.current = generation;

      client.beginFileMutation(fileId, projectId, true);

      try {
        await cancelFileReads(client, generation, fileId, projectId);

        if (
          generation !== client.store.getState().sessionGeneration ||
          !mounted.current
        ) {
          throw abortedError();
        }

        await fileService.remove(client.request, fileId);

        if (
          generation !== client.store.getState().sessionGeneration ||
          !mounted.current
        ) {
          throw abortedError();
        }

        onSuccess?.();

        client.queryClient.removeQueries({
          queryKey: fileKeys.detail(generation, fileId),
        });
      } finally {
        if (generation === client.store.getState().sessionGeneration) {
          client.finishFileMutation(fileId);
          await invalidateFile(client, generation, fileId, projectId);
        }
      }
    },
  });

  return {
    error: origin.current === currentGeneration ? error : null,
    isPending: origin.current === currentGeneration && isPending,
    remove: mutateAsync,
  };
}
