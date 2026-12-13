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

  const retireFile = (fileId: string) => {
    fileRetirementListeners.forEach((listener) => listener(fileId));
  };

  const watchFileRetirement = (listener: (fileId: string) => void) => {
    fileRetirementListeners.add(listener);

    return () => {
      fileRetirementListeners.delete(listener);
    };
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
  };
};

export type ScopeClient = ReturnType<typeof createClient>;
