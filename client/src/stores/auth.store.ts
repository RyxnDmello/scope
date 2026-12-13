import { createStore } from "zustand/vanilla";

import type { AuthResponse, PublicUser } from "@validators/auth.validator";

import type ClientError from "@errors/ClientError";

export type AuthStatus =
  "restoring" | "authenticated" | "unauthenticated" | "temporary-error";

export interface AuthState {
  status: AuthStatus;
  user: PublicUser | null;
  accessToken: string | null;
  sessionGeneration: number;
  error: ClientError | null;
  retire: (status?: AuthStatus) => number;
  publish: (generation: number, result: AuthResponse) => void;
  fail: (generation: number, error: ClientError, terminal: boolean) => void;
}

/** One memory-only authority per mounted app; actions perform no async I/O. */
export const createAuthStore = () =>
  createStore<AuthState>()((set, get) => ({
    user: null,
    error: null,
    accessToken: null,
    status: "restoring",
    sessionGeneration: 0,
    retire: (status = "unauthenticated") => {
      const generation = get().sessionGeneration + 1;

      set({
        status,
        user: null,
        error: null,
        accessToken: null,
        sessionGeneration: generation,
      });

      return generation;
    },
    publish: (generation, result) => {
      if (get().sessionGeneration !== generation) {
        return;
      }

      const previousUser = get().user;

      const sessionGeneration =
        previousUser && previousUser.id !== result.user.id
          ? generation + 1
          : generation;

      set({
        ...result,
        error: null,
        sessionGeneration,
        status: "authenticated",
      });
    },
    fail: (generation, error, terminal) => {
      if (get().sessionGeneration !== generation) {
        return;
      }

      set({
        error,
        user: null,
        accessToken: null,
        status: terminal ? "unauthenticated" : "temporary-error",
      });
    },
  }));

export type AuthStore = ReturnType<typeof createAuthStore>;
