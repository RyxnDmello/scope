import { useQuery } from "@tanstack/react-query";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";

import projectService from "@services/project.service";

import { projectKeys } from "@config/query.config";

import { inputIdSchema } from "@validators/auth.validator";

export default function useProject(projectId: string) {
  const client = useClient();

  const { request } = useFetch();

  const status = useAuthStore((state) => state.status);

  const generation = useAuthStore((state) => state.sessionGeneration);

  const normalized = inputIdSchema.safeParse(projectId);

  const id = normalized.success ? normalized.data : projectId;

  const enabled = normalized.success && status === "authenticated";

  const detail = useQuery({
    queryKey: projectKeys.detail(generation, id),
    enabled,
    queryFn: ({ signal }) => projectService.get(request, id, signal),
  });

  const members = useQuery({
    queryKey: projectKeys.members(generation, id),
    enabled,
    queryFn: async ({ signal }) => {
      let epoch = client.getMutationEpoch();

      const page = await projectService.members(request, id, signal);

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
    },
  });

  return {
    id,
    valid: normalized.success,
    detail,
    members,
  };
}
