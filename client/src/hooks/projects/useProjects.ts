import { useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";

import useFetch from "@hooks/useFetch";
import useAuthStore from "@hooks/auth/useAuthStore";
import projectService from "@services/project.service";
import { projectKeys } from "@config/query.config";
import type { ProjectDto } from "@validators/project.validator";

const PAGE_SIZE = 5;
type ProjectPage = Awaited<ReturnType<typeof projectService.list>>;

// Query select is stable and memoized by TanStack; unchanged cards keep identity.
const selectProjects = (data: InfiniteData<ProjectPage, number>) => {
  const projects: ProjectDto[] = [];
  const seen = new Set<string>();
  for (const page of data.pages) {
    for (const project of page.projects) {
      if (!seen.has(project.id)) {
        seen.add(project.id);
        projects.push(project);
      }
    }
  }
  return { projects, total: data.pages.at(-1)?.total ?? 0 };
};

export default function useProjects() {
  const { request } = useFetch();
  const status = useAuthStore((state) => state.status);
  const generation = useAuthStore((state) => state.sessionGeneration);

  return useInfiniteQuery({
    enabled: status === "authenticated",
    queryKey: projectKeys.infiniteList(generation, PAGE_SIZE),
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) =>
      projectService.list(
        request,
        { limit: PAGE_SIZE, offset: pageParam },
        signal,
      ),
    getNextPageParam: (lastPage) => {
      const next = lastPage.offset + lastPage.limit;
      return lastPage.projects.length > 0 && next < lastPage.total
        ? next
        : undefined;
    },
    select: selectProjects,
    staleTime: 15_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}
