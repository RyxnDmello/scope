import { useQuery } from "@tanstack/react-query";

import useFetch from "@hooks/useFetch";
import useAuthStore from "@hooks/auth/useAuthStore";

import fileService from "@services/file.service";

import { fileKeys } from "@config/query.config";

import { paginationSchema, type Pagination } from "@validators/file.validator";

export default function useFiles(
  pagination: Pagination = { limit: 50, offset: 0 },
) {
  const { request } = useFetch();

  const status = useAuthStore((state) => state.status);
  const generation = useAuthStore((state) => state.sessionGeneration);

  const valid = paginationSchema.safeParse(pagination).success;

  const listFiles = (signal: AbortSignal) =>
    fileService.list(request, pagination, signal);

  const {
    data: page,
    error,
    isPending,
    isFetching,
    refetch,
  } = useQuery({
    retry: false,
    enabled: status === "authenticated" && valid,
    queryKey: fileKeys.list(generation, pagination.limit, pagination.offset),
    queryFn: ({ signal }) => listFiles(signal),
  });

  return {
    page,
    error,
    isPending,
    isFetching,
    refetch,
  };
}
