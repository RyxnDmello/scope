import { useQuery } from "@tanstack/react-query";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";

import fileService from "@services/file.service";

import { fileKeys } from "@config/query.config";

import { paginationSchema, type Pagination } from "@validators/file.validator";

export default function useFiles(
  pagination: Pagination = { limit: 50, offset: 0 },
) {
  const client = useClient();

  const { request } = useFetch();

  const status = useAuthStore((state) => state.status);

  const generation = useAuthStore((state) => state.sessionGeneration);

  const valid = paginationSchema.safeParse(pagination).success;

  const listFiles = async (signal: AbortSignal) => {
    let epoch = client.getMutationEpoch();

    const page = await fileService.list(request, pagination, signal);

    if (
      !signal.aborted &&
      generation === client.store.getState().sessionGeneration &&
      epoch === client.getMutationEpoch()
    ) {
      page.files.forEach((file) => {
        client.reconcileFile(file.id, epoch);
        epoch = client.getMutationEpoch();
      });
    }

    return page;
  };

  const {
    error,
    isPending,
    isFetching,
    data: page,
    refetch,
  } = useQuery({
    retry: false,
    enabled: status === "authenticated" && valid,
    queryKey: fileKeys.list(generation, pagination.limit, pagination.offset),
    queryFn: ({ signal }) => listFiles(signal),
    staleTime: 15_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  return {
    page,
    error,
    isPending,
    isFetching,
    refetch,
  };
}
