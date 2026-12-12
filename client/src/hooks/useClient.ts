import { useContext } from "react";

import { ClientContext } from "@providers/ClientContext";

export default function useClient() {
  const client = useContext(ClientContext);

  if (!client) {
    throw new Error("Scope hooks require AppProvider");
  }

  return client;
}
