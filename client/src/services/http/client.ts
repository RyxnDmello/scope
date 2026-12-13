import authService from "@services/auth.service";

import { createAuthStore } from "@stores/auth.store";

import { parseApiUrl } from "@config/public.config";
import { createQueryClient } from "@config/query.config";

import type { AuthResponse } from "@validators/auth.validator";

import { abortedError, safeError } from "@errors/ClientError";

import { createTransport } from "./transport";

/** Coordinates lifetime only; Zustand remains the sole session-state authority. */
export const createClient = (baseUrl: string, fetcher?: typeof fetch) => {
  const store = createAuthStore();

  const queryClient = createQueryClient();

  let mounts = 0;

  const fileRetirementListeners = new Set<(fileId: string) => void>();

  const projectRetirementListeners = new Set<(id: string) => void>();

  const mutationListeners = new Set<() => void>();

  const fileMutations = new Map<
    string,
    {
      pending: boolean;
      projectId?: string | null;
    }
  >();

  let mutationEpoch = 0;

  const notifyMutations = () => {
    mutationEpoch++;
    mutationListeners.forEach((listener) => listener());
  };

  const watchMutations = (listener: () => void) => {
    mutationListeners.add(listener);

    return () => {
      mutationListeners.delete(listener);
    };
  };

  const getMutationEpoch = () => mutationEpoch;

  const isFileUnavailable = (id: string) => fileMutations.has(id);

  const isFilePending = (id: string) => fileMutations.get(id)?.pending === true;

  const isProjectUnavailable = (id: string) =>
    [...fileMutations.values()].some((state) => state.projectId === id);

  const retireProject = (id: string) =>
    projectRetirementListeners.forEach((listener) => listener(id));

  const watchProjectRetirement = (listener: (id: string) => void) => {
    projectRetirementListeners.add(listener);

    return () => {
      projectRetirementListeners.delete(listener);
    };
  };

  const retireFile = (fileId: string) => {
    fileRetirementListeners.forEach((listener) => listener(fileId));
  };

  const watchFileRetirement = (listener: (fileId: string) => void) => {
    fileRetirementListeners.add(listener);

    return () => {
      fileRetirementListeners.delete(listener);
    };
  };

  const beginFileMutation = (
    id: string,
    projectId?: string | null,
    allowSettled = false,
  ) => {
    if (
      fileMutations.has(id) &&
      (!allowSettled || fileMutations.get(id)?.pending)
    ) {
      throw abortedError();
    }

    fileMutations.set(id, { pending: true, projectId });
    retireFile(id);
    notifyMutations();
  };

  const finishFileMutation = (id: string) => {
    const state = fileMutations.get(id);

    if (state) {
      state.pending = false;
      notifyMutations();
    }
  };
  // Only a fresh read started after the mutation settled may unblock Ask.

  const reconcileFile = (id: string, epoch: number) => {
    if (epoch === mutationEpoch && fileMutations.get(id)?.pending === false) {
      fileMutations.delete(id);
      notifyMutations();
    }
  };

  let bootstrapped = false;

  let refreshFlight: Promise<void> | undefined;

  let cookieTail: Promise<unknown> = Promise.resolve();

  const serializeCookie = <T>(action: () => Promise<T>): Promise<T> => {
    const pending = cookieTail.then(action, action);

    cookieTail = pending.catch(() => {});

    return pending;
  };

  const clearPrivate = () => {
    fileMutations.clear();
    notifyMutations();
    void queryClient.cancelQueries({ queryKey: ["private"] });
    queryClient.removeQueries({ queryKey: ["private"] });
    queryClient.getMutationCache().clear();
  };

  store.subscribe((state, previous) => {
    if (state.sessionGeneration !== previous.sessionGeneration) {
      clearPrivate();
    }
  });

  const refresh = (): Promise<void> => {
    if (refreshFlight) {
      return refreshFlight;
    }

    const generation = store.getState().sessionGeneration;

    refreshFlight = serializeCookie(async () => {
      if (store.getState().sessionGeneration !== generation) {
        throw abortedError();
      }

      try {
        const result = await authService.refresh(request);

        store.getState().publish(generation, result);
      } catch (error) {
        const safe = safeError(error);

        const terminal =
          safe.status === 401 &&
          ["REFRESH_TOKEN_INVALID", "UNAUTHORIZED"].includes(safe.code);

        if (store.getState().sessionGeneration === generation) {
          if (terminal) {
            const retired = store.getState().retire();

            store.getState().fail(retired, safe, true);
          } else {
            const retired = store.getState().retire("temporary-error");

            store.getState().fail(retired, safe, false);
          }
        }

        throw safe;
      }
    }).finally(() => {
      refreshFlight = undefined;
    });

    return refreshFlight;
  };

  const request = createTransport({
    baseUrl: parseApiUrl(baseUrl),
    store,
    refresh,
    fetcher,
  });

  const restore = (force = false) => {
    if (bootstrapped && !force) {
      return refreshFlight ?? Promise.resolve();
    }

    bootstrapped = true;

    return refresh();
  };

  const credentials = (action: () => Promise<AuthResponse>) => {
    bootstrapped = true;
    // Credential forms remain mounted while their own pending state owns submission.
    // "restoring" is reserved for bootstrap, which intentionally gates all children.
    const generation = store.getState().retire();

    return serializeCookie(async () => {
      if (store.getState().sessionGeneration !== generation) {
        throw abortedError();
      }

      try {
        const result = await action();

        if (store.getState().sessionGeneration !== generation) {
          throw abortedError();
        }

        store.getState().publish(generation, result);

        return;
      } catch (error) {
        const safe = safeError(error);

        store
          .getState()
          .fail(
            generation,
            safe,
            safe.status !== undefined && safe.status < 500,
          );

        throw safe;
      }
    });
  };

  const logout = (action: () => Promise<void>) => {
    bootstrapped = true;

    const generation = store.getState().retire();

    return serializeCookie(async () => {
      try {
        await action();
      } catch (error) {
        const safe = safeError(error);

        store.getState().fail(generation, safe, false);

        throw safe;
      }
    });
  };
  // Deferring only local disposal makes StrictMode's setup/cleanup/setup safe.

  const attach = () => {
    mounts++;

    return () => {
      mounts--;
      queueMicrotask(() => {
        if (mounts === 0) {
          store.getState().retire();
          queryClient.clear();
        }
      });
    };
  };

  return {
    store,
    queryClient,
    request,
    restore,
    refresh,
    credentials,
    logout,
    attach,
    retireFile,
    watchFileRetirement,
    retireProject,
    watchProjectRetirement,
    beginFileMutation,
    finishFileMutation,
    reconcileFile,
    isFileUnavailable,
    isFilePending,
    isProjectUnavailable,
    watchMutations,
    getMutationEpoch,
  };
};

export type ScopeClient = ReturnType<typeof createClient>;
