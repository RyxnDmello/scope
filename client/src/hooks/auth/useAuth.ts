import { useEffect, useRef, useState } from "react";

import useFetch from "@hooks/useFetch";
import useClient from "@hooks/useClient";

import authService from "@services/auth.service";

import type { LoginInput, RegisterInput } from "@validators/auth.validator";

import type ClientError from "@errors/ClientError";
import { abortedError, safeError } from "@errors/ClientError";

import useAuthStore from "./useAuthStore";

export default function useAuth() {
  const busy = useRef(false);

  const mounted = useRef(true);

  const [isPending, setPending] = useState(false);

  const [error, setError] = useState<ClientError | null>(null);

  const client = useClient();

  const { request } = useFetch();

  const user = useAuthStore((state) => state.user);

  const status = useAuthStore((state) => state.status);

  const restorationError = useAuthStore((state) => state.error);

  const login = async (input: LoginInput) => {
    if (busy.current) {
      throw abortedError();
    }

    busy.current = true;

    setError(null);
    setPending(true);

    try {
      await client.credentials(() => authService.login(request, input));
    } catch (failure) {
      if (mounted.current) {
        setError(safeError(failure));
      }

      throw safeError(failure);
    } finally {
      busy.current = false;

      if (mounted.current) {
        setPending(false);
      }
    }
  };

  const register = async (input: RegisterInput) => {
    if (busy.current) {
      throw abortedError();
    }

    busy.current = true;

    setError(null);
    setPending(true);

    try {
      await client.credentials(() => authService.register(request, input));
    } catch (failure) {
      if (mounted.current) {
        setError(safeError(failure));
      }

      throw safeError(failure);
    } finally {
      busy.current = false;

      if (mounted.current) {
        setPending(false);
      }
    }
  };

  const logout = async () => {
    if (busy.current) {
      throw abortedError();
    }

    busy.current = true;

    setError(null);
    setPending(true);

    try {
      await client.logout(() => authService.logout(request));
    } catch (failure) {
      if (mounted.current) {
        setError(safeError(failure));
      }

      throw safeError(failure);
    } finally {
      busy.current = false;

      if (mounted.current) {
        setPending(false);
      }
    }
  };

  const getCurrentUser = (signal?: AbortSignal) =>
    authService.auth(request, signal);

  const restore = () => client.restore(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  return {
    user,
    status,
    error,
    isPending,
    restorationError,
    isRestoring: status === "restoring",
    isAuthenticated: status === "authenticated",
    login,
    logout,
    restore,
    register,
    getCurrentUser,
  };
}
