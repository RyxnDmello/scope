import { describe, expect, it, vi } from "vitest";

import authService from "@services/auth.service";
import fileService from "@services/file.service";

import ClientError from "@errors/ClientError";

import { abortable } from "@utils/cancellation";

import {
  auth,
  user,
  file,
  json,
  deferred,
  setupClient,
  failure,
} from "./fixtures";

describe("retirement and failure edges", () => {
  it("refresh returning another account retires old private caches and consumers", async () => {
    const other = {
      ...auth,
      user: { ...user, id: "444444444444444444444444" },
      accessToken: "synthetic-other",
    };
    const { client } = setupClient(async () => json(other));

    client.queryClient.setQueryData(["private", 0, "files"], file);

    await client.refresh();

    expect(client.store.getState()).toMatchObject({
      sessionGeneration: 1,
      user: other.user,
    });
    expect(
      client.queryClient.getQueriesData({ queryKey: ["private"] }),
    ).toHaveLength(0);
  });

  it("pending login settles before logout cookie action; obsolete login cannot publish", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(async (url) =>
      String(url).endsWith("/auth/login")
        ? pending.promise
        : new Response(null, { status: 204 }),
    );
    const login = client.credentials(() =>
      authService.login(client.request, {
        email: user.email,
        password: "exact",
      }),
    );
    const loginAssertion = expect(login).rejects.toMatchObject({
      code: "ABORTED",
    });

    await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));

    const logout = client.logout(() => authService.logout(client.request));

    expect(client.store.getState().user).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);

    pending.resolve(json(auth));

    await loginAssertion;
    await logout;
    expect(
      fetcher.mock.calls.map(([url]) => String(url).split("/").at(-1)),
    ).toEqual(["login", "logout"]);
    expect(client.store.getState().status).toBe("unauthenticated");
  });

  it("aborts while decoding an error body even when the body transport ignores abort", async () => {
    const pending = deferred<unknown>();
    const response = failure("SERVICE_UNAVAILABLE", 503);

    vi.spyOn(response, "json").mockReturnValue(pending.promise);

    const { client } = setupClient(async () => response);
    const controller = new AbortController();
    const result = fileService.get(client.request, file.id, controller.signal);

    await Promise.resolve();
    controller.abort();

    await expect(result).rejects.toMatchObject({ code: "ABORTED" });
    pending.resolve({ error: "late", code: "SERVICE_UNAVAILABLE" });
  });

  it("repeated expiry never adds a second refresh or third GET", async () => {
    const { client, fetcher } = setupClient(async (url) =>
      String(url).endsWith("/auth/refresh")
        ? json({ ...auth, accessToken: "synthetic-new" })
        : failure("ACCESS_TOKEN_EXPIRED"),
    );

    await expect(
      fileService.get(client.request, file.id),
    ).rejects.toMatchObject({ code: "ACCESS_TOKEN_EXPIRED" });
    expect(
      fetcher.mock.calls.filter(([url]) =>
        String(url).endsWith("/auth/refresh"),
      ),
    ).toHaveLength(1);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it.each(["POST", "PATCH", "DELETE"] as const)(
    "does not replay ambiguous %s transport failure",
    async (method) => {
      const { client, fetcher } = setupClient(async () => {
        throw new Error("internal socket details");
      });

      await expect(
        client.request("/files", {
          method,
          policy: "protected",
          status: 204,
          parse: async () => {},
        }),
      ).rejects.toMatchObject({
        code: "NETWORK_ERROR",
        message: "Service could not be reached",
      });
      expect(fetcher).toHaveBeenCalledTimes(1);
    },
  );

  it("an already-aborted waiter consumes late rejection without unhandled errors", async () => {
    const pending = deferred<void>();
    const controller = new AbortController();

    controller.abort();

    await expect(
      abortable(pending.promise, controller.signal),
    ).rejects.toMatchObject({ code: "ABORTED" });

    pending.reject(new ClientError("Safe failure", "SAFE_FAILURE", "api"));
    await Promise.resolve();
  });
});
