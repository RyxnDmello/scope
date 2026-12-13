import type { AuthStore } from "@stores/auth.store";

import { errorSchema } from "@validators/response.validator";

import type { ApiRequest } from "@type/http";

import { abortable } from "@utils/cancellation";

import ClientError, {
  safeError,
  abortedError,
  protocolError,
} from "@errors/ClientError";

interface TransportOptions {
  baseUrl: string;
  store: AuthStore;
  refresh: () => Promise<void>;
  fetcher?: typeof fetch;
}

/** The parser runs inside request ownership, including streaming consumption. */
export const createTransport = ({
  baseUrl,
  store,
  refresh,
  fetcher = fetch,
}: TransportOptions): ApiRequest => {
  const request: ApiRequest = async (path, options) => {
    if (
      !/^\/[a-zA-Z0-9/?=&_-]*$/.test(path) ||
      path.startsWith("//") ||
      path.includes("..")
    ) {
      throw new ClientError(
        "Invalid API target",
        "INVALID_TARGET",
        "configuration",
      );
    }

    const target = new URL(baseUrl + path);

    const base = new URL(baseUrl);

    if (
      target.origin !== base.origin ||
      !target.pathname.startsWith(base.pathname + "/")
    ) {
      throw new ClientError(
        "Invalid API target",
        "INVALID_TARGET",
        "configuration",
      );
    }

    const protectedCall = options.policy === "protected";

    const generation = store.getState().sessionGeneration;

    const controller = new AbortController();

    const timeout = setTimeout(
      () =>
        controller.abort(
          new ClientError(
            "Operation timed out",
            "OPERATION_TIMEOUT",
            "network",
          ),
        ),
      options.timeoutMs ?? 15000,
    );

    const signal = options.signal
      ? AbortSignal.any([options.signal, controller.signal])
      : controller.signal;

    const unsubscribe = protectedCall
      ? store.subscribe((state) => {
          if (state.sessionGeneration !== generation) {
            controller.abort();
          }
        })
      : () => {};

    const check = () => {
      if (signal.aborted) {
        throw signal.reason instanceof ClientError
          ? signal.reason
          : abortedError();
      }

      if (
        protectedCall &&
        (store.getState().sessionGeneration !== generation ||
          store.getState().status !== "authenticated")
      ) {
        throw abortedError();
      }
    };

    let retried = false;

    let refreshed = false;

    let ownedResponse: Response | undefined;

    try {
      while (true) {
        check();

        const headers = new Headers();

        const token = store.getState().accessToken;

        if (protectedCall && token) {
          headers.set("Authorization", "Bearer " + token);
        }

        if (options.json !== undefined) {
          headers.set("Content-Type", "application/json");
        }

        let response: Response;

        try {
          const pending = fetcher(target.href, {
            method: options.method,
            headers,
            body:
              options.json !== undefined
                ? JSON.stringify(options.json)
                : options.body,
            credentials: options.policy === "cookie" ? "include" : "omit",
            redirect: "error",
            cache: "no-store",
            signal,
          });

          // Cookie callers await the owned fetch itself before a conflicting action.
          // Private consumers may retire promptly even when a test transport ignores abort.
          if (protectedCall) {
            void pending.then(
              (late) => {
                if (signal.aborted) {
                  void late.body?.cancel().catch(() => {});
                }
              },
              () => {},
            );
          }

          response = protectedCall
            ? await abortable(pending, signal)
            : await pending;
        } catch (error) {
          check();

          if (options.method === "GET" && protectedCall && !retried) {
            retried = true;
            continue;
          }

          throw safeError(error);
        }

        ownedResponse = response;
        check();

        if (!response.ok) {
          let apiError: ClientError;

          try {
            if (
              response.headers.get("content-type")?.split(";")[0].trim() !==
              "application/json"
            ) {
              throw protocolError();
            }

            const parsed = errorSchema.safeParse(
              await abortable(response.json(), signal),
            );

            if (!parsed.success) {
              throw protocolError();
            }

            apiError = new ClientError(
              parsed.data.error,
              parsed.data.code,
              "api",
              response.status,
            );
          } catch {
            apiError = protocolError();
          }

          check();

          if (
            protectedCall &&
            apiError.status === 401 &&
            apiError.code === "UNAUTHORIZED"
          ) {
            store.getState().retire();

            throw apiError;
          }

          if (
            protectedCall &&
            apiError.status === 401 &&
            apiError.code === "ACCESS_TOKEN_EXPIRED"
          ) {
            // A concurrent request may already have refreshed this exact token.
            if (!refreshed && store.getState().accessToken === token) {
              refreshed = true;
              await abortable(refresh(), signal);
            }

            check();

            if (options.method === "GET" && !retried) {
              retried = true;
              continue;
            }
          }

          if (
            protectedCall &&
            options.method === "GET" &&
            response.status >= 500 &&
            !retried
          ) {
            retried = true;
            continue;
          }

          throw apiError;
        }

        if (response.status !== options.status) {
          void response.body?.cancel().catch(() => {});

          throw protocolError();
        }

        const result = await abortable(options.parse(response, signal), signal);

        check();

        return result;
      }
    } catch (error) {
      if (error instanceof ClientError && error.kind === "api") {
        throw error;
      }

      if (signal.aborted) {
        throw signal.reason instanceof ClientError
          ? signal.reason
          : abortedError();
      }

      throw safeError(error);
    } finally {
      clearTimeout(timeout);
      unsubscribe();
      controller.abort();
      void ownedResponse?.body?.cancel().catch(() => {});
    }
  };

  return request;
};
