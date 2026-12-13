import { useQuery } from "@tanstack/react-query";

import useFetch from "@hooks/useFetch";
import useAuthStore from "@hooks/auth/useAuthStore";

import fileService from "@services/file.service";

import { fileKeys } from "@config/query.config";

import { inputIdSchema } from "@validators/auth.validator";

export default function useFile(fileId: string) {
  const { request } = useFetch();

  const status = useAuthStore((state) => state.status);
  const generation = useAuthStore((state) => state.sessionGeneration);

  const normalized = inputIdSchema.safeParse(fileId);
  const id = normalized.success ? normalized.data : fileId;

  const getFile = (signal: AbortSignal) => fileService.get(request, id, signal);

  const {
    data: file,
    error,
    isPending,
    isFetching,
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
