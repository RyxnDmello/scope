import { useQuery } from "@tanstack/react-query";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";

import fileService from "@services/file.service";

import { fileKeys } from "@config/query.config";

import { inputIdSchema } from "@validators/auth.validator";

export default function useFile(fileId: string) {
  const client = useClient();

  const { request } = useFetch();

  const status = useAuthStore((state) => state.status);

  const generation = useAuthStore((state) => state.sessionGeneration);

  const normalized = inputIdSchema.safeParse(fileId);

  const id = normalized.success ? normalized.data : fileId;

  const getFile = async (signal: AbortSignal) => {
    const epoch = client.getMutationEpoch();

    const file = await fileService.get(request, id, signal);

    if (
      !signal.aborted &&
      client.store.getState().sessionGeneration === generation
    ) {
      client.reconcileFile(id, epoch);
    }

    return file;
  };

  const {
    error,
    isPending,
    isFetching,
    data: file,
    refetch,
  } = useQuery({
    retry: false,
    queryKey: fileKeys.detail(generation, id),
    enabled: status === "authenticated" && normalized.success,
    queryFn: ({ signal }) => getFile(signal),
  });

  return {
    file,
    error,
    isPending,
    isFetching,
    refetch,
  };
}
