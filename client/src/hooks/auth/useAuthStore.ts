import { useStore } from "zustand";

import useClient from "@hooks/useClient";

import type { AuthState } from "@stores/auth.store";

export default function useAuthStore<T>(selector: (state: AuthState) => T) {
  const { store } = useClient();

  return useStore(store, selector);
}
