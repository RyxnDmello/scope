import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { ClientContext } from "@providers/ClientContext";

import type { ScopeClient } from "@services/http/client";

export const createWrapper = (client: ScopeClient) => {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <ClientContext.Provider value={client}>
        <QueryClientProvider client={client.queryClient}>
          {children}
        </QueryClientProvider>
      </ClientContext.Provider>
    );
  }

  return Wrapper;
};
