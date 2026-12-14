import { QueryClient } from "@tanstack/react-query";

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

export const fileKeys = {
  scope: (generation: number) => ["private", generation, "files"] as const,
  lists: (generation: number) =>
    ["private", generation, "files", "list"] as const,
  list: (generation: number, limit: number, offset: number) =>
    ["private", generation, "files", "list", limit, offset] as const,
  detail: (generation: number, fileId: string) =>
    ["private", generation, "files", "detail", fileId] as const,
};

export const projectKeys = {
  infiniteList: (generation: number, limit: number) =>
    ["private", generation, "projects", "list", "infinite", limit] as const,
  scope: (generation: number) => ["private", generation, "projects"] as const,
  lists: (generation: number) =>
    ["private", generation, "projects", "list"] as const,
  list: (generation: number, limit: number, offset: number) =>
    ["private", generation, "projects", "list", limit, offset] as const,
  detail: (generation: number, id: string) =>
    ["private", generation, "projects", "detail", id] as const,
  members: (generation: number, id: string) =>
    ["private", generation, "projects", "members", id] as const,
};
