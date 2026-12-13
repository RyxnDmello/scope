import { useRef } from "react";
import { useMutation } from "@tanstack/react-query";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";

import fileService from "@services/file.service";

import { fileKeys } from "@config/query.config";

import { abortedError } from "@errors/ClientError";

export default function useRemoveFile(fileId: string) {
  const client = useClient();
  const { request } = useFetch();

  const busy = useRef(false);

  const removeFile = async () => {
    const generation = client.store.getState().sessionGeneration;

    try {
      await fileService.remove(request, fileId);

      if (client.store.getState().sessionGeneration === generation) {
        client.retireFile(fileId);

        client.queryClient.removeQueries({
          queryKey: fileKeys.detail(generation, fileId),
        });
      }
    } finally {
      if (client.store.getState().sessionGeneration === generation) {
        void client.queryClient.invalidateQueries({
          queryKey: fileKeys.lists(generation),
        });

        void client.queryClient.invalidateQueries({
          queryKey: fileKeys.detail(generation, fileId),
        });
      }
    }
  };

  const { mutateAsync, error, isPending } = useMutation({
    mutationFn: removeFile,
  });

  const remove = async () => {
    if (busy.current) {
      throw abortedError();
    }

    busy.current = true;

    try {
      await mutateAsync();
    } finally {
      busy.current = false;
    }
  };

  return {
    error,
    isPending,
    remove,
  };
}
