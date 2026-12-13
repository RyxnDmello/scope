import { useQuery } from "@tanstack/react-query";

import useFetch from "@hooks/useFetch";
import useAuthStore from "@hooks/auth/useAuthStore";

import projectService from "@services/project.service";

import { projectKeys } from "@config/query.config";

import type { Pagination } from "@validators/file.validator";

export default function useProjects(
  pagination: Pagination = { limit: 5, offset: 0 },
) {
  const { request } = useFetch();

  const status = useAuthStore((state) => state.status);

  const generation = useAuthStore((state) => state.sessionGeneration);

  const { data, error, isPending, isFetching, refetch } = useQuery({
    enabled: status === "authenticated",
    queryKey: projectKeys.list(generation, pagination.limit, pagination.offset),
    queryFn: ({ signal }) => projectService.list(request, pagination, signal),
  });

  return {
    data,
    error,
    isPending,
    isFetching,
    refetch,
  };
}
