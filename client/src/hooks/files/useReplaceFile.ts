import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";

import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";

import fileService from "@services/file.service";

import type { FileDto } from "@validators/file.validator";

import { abortedError } from "@errors/ClientError";

import { cancelFileReads, invalidateFile } from "./reconcile";

export default function useReplaceFile(file: FileDto, onSuccess?: () => void) {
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

  const mutation = useMutation({
    mutationFn: async (replacement: File) => {
      const generation = client.store.getState().sessionGeneration;

      origin.current = generation;
      client.beginFileMutation(file.id, file.projectId);

      try {
        await cancelFileReads(client, generation, file.id, file.projectId);

        if (
          generation !== client.store.getState().sessionGeneration ||
          !mounted.current
        ) {
          throw abortedError();
        }

        const result = await fileService.replace(client.request, file, {
          file: replacement,
        });

        if (
          generation !== client.store.getState().sessionGeneration ||
          !mounted.current
        ) {
          throw abortedError();
        }

        onSuccess?.();

        return result;
      } finally {
        if (generation === client.store.getState().sessionGeneration) {
          client.finishFileMutation(file.id);
          await invalidateFile(client, generation, file.id, file.projectId);
        }
      }
    },
  });

  return {
    isPending: origin.current === currentGeneration && mutation.isPending,
    error: origin.current === currentGeneration ? mutation.error : null,
    reset: mutation.reset,
    mutateAsync: mutation.mutateAsync,
  };
}
