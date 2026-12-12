import { createContext } from "react";

import type { ScopeClient } from "@services/http/client";

export const ClientContext = createContext<ScopeClient | null>(null);
