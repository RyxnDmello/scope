"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";

import { createClient, type ScopeClient } from "@services/http/client";

import { getApiUrl } from "@config/public.config";

import { ClientContext } from "./ClientContext";

interface AppProviderProps {
  children: ReactNode;
  client?: ScopeClient;
}

/** Per-mounted-app cache/session; rendering and static build perform no I/O. */
export default function AppProvider({ children, client }: AppProviderProps) {
  const [scopeClient] = useState(() => client ?? createClient(getApiUrl()));

  useEffect(() => {
    const detach = scopeClient.attach();

    void scopeClient.restore().catch(() => {});

    return detach;
  }, [scopeClient]);

  return (
    <ClientContext.Provider value={scopeClient}>
      <QueryClientProvider client={scopeClient.queryClient}>
        {children}
      </QueryClientProvider>
    </ClientContext.Provider>
  );
}
