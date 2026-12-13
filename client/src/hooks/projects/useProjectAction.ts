import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";

import useClient from "@hooks/useClient";
import useAuthStore from "@hooks/auth/useAuthStore";

import projectService from "@services/project.service";

import { projectKeys } from "@config/query.config";

import type {
  ProjectDto,
  PatchProjectInput,
  CreateProjectInput,
} from "@validators/project.validator";

import { abortedError } from "@errors/ClientError";

type Action =
  | {
      kind: "create";
      input: CreateProjectInput;
    }
  | {
      kind: "update";
      id: string;
      input: PatchProjectInput;
    }
  | {
      kind: "remove";
      id: string;
    };

export default function useProjectAction(onSuccess?: () => void) {
  const client = useClient();

  const busy = useRef(false);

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
    mutationFn: async (action: Action) => {
      if (busy.current) {
        throw abortedError();
      }

      busy.current = true;

      const generation = client.store.getState().sessionGeneration;

      origin.current = generation;

      try {
        if (action.kind !== "create") {
          await client.queryClient.cancelQueries({
            queryKey: projectKeys.detail(generation, action.id),
          });
        }

        if (
          generation !== client.store.getState().sessionGeneration ||
          !mounted.current
        ) {
          throw abortedError();
        }

        if (action.kind === "remove") {
          client.retireProject(action.id);
        }

        let result: ProjectDto | undefined;

        if (action.kind === "create") {
          result = await projectService.create(client.request, action.input);
        } else if (action.kind === "update") {
          result = await projectService.update(
            client.request,
            action.id,
            action.input,
          );
        } else {
          await projectService.remove(client.request, action.id);
        }

        if (
          generation !== client.store.getState().sessionGeneration ||
          !mounted.current
        ) {
          throw abortedError();
        }

        if (action.kind === "remove") {
          client.queryClient.removeQueries({
            queryKey: projectKeys.detail(generation, action.id),
          });
          client.queryClient.removeQueries({
            queryKey: projectKeys.members(generation, action.id),
          });
        }

        onSuccess?.();

        return result;
      } finally {
        busy.current = false;

        if (generation === client.store.getState().sessionGeneration) {
          await client.queryClient.invalidateQueries({
            queryKey: projectKeys.lists(generation),
          });

          if (action.kind !== "create") {
            await client.queryClient.invalidateQueries({
              queryKey: projectKeys.detail(generation, action.id),
            });
          }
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
