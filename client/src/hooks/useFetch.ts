import { useCallback, useEffect, useRef } from "react";

import useClient from "@hooks/useClient";

import type { ApiRequest, RequestOptions } from "@type/http";

/** Stable React request entry; domain services remain ordinary functions. */
export default function useFetch() {
  const client = useClient();

  const lifetime = useRef(new AbortController());

  useEffect(() => {
    if (lifetime.current.signal.aborted) {
      lifetime.current = new AbortController();
    }

    const controller = lifetime.current;

    return () => controller.abort();
  }, []);

  const request: ApiRequest = useCallback(
    <T>(path: string, options: RequestOptions<T>) => {
      const signal = options.signal
        ? AbortSignal.any([options.signal, lifetime.current.signal])
        : lifetime.current.signal;

      return client.request(path, { ...options, signal });
    },
    [client],
  );

  return {
    request,
  };
}
