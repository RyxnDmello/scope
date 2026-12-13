import { describe, expect, it, vi } from "vitest";

import ClientError from "@errors/ClientError";

import authService from "@services/auth.service";
import fileService from "@services/file.service";
import { createClient } from "@services/http/client";

import {
  auth,
  file,
  user,
  json,
  failure,
  deferred,
  setupClient,
} from "./fixtures";

describe("session and cookie coordination", () => {
  it("coalesces repeated bootstrap before and after resolution", async () => {
    const pending = deferred<Response>();
    const fetcher = vi.fn<typeof fetch>(() => pending.promise);
    const client = createClient("http://localhost:8080/api", fetcher);
    const first = client.restore();
    const second = client.restore();

    await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    expect(first).toBe(second);
    expect(client.store.getState().status).toBe("restoring");
    pending.resolve(json(auth));

    await Promise.all([first, second]);
    await client.restore();

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(client.store.getState()).toMatchObject({
      status: "authenticated",
      user,
    });
  });

  it.each([
    ["REFRESH_TOKEN_INVALID", 401, "unauthenticated"],
    ["SERVICE_UNAVAILABLE", 503, "temporary-error"],
  ] as const)(
    "distinguishes restoration rejection %s",
    async (code, status, expected) => {
      const fetcher = vi.fn<typeof fetch>(async () => failure(code, status));
      const client = createClient("http://localhost:8080/api", fetcher);

      await expect(client.restore()).rejects.toMatchObject({ code });
      expect(client.store.getState()).toMatchObject({
        status: expected,
        user: null,
        accessToken: null,
      });
      expect(fetcher).toHaveBeenCalledTimes(1);
    },
  );

  it("serializes logout behind a pending refresh and suppresses late refresh auth", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(async (url) =>
      String(url).endsWith("/auth/refresh")
        ? pending.promise
        : new Response(null, { status: 204 }),
    );
    const refresh = client.refresh();

    await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));

    const logout = client.logout(() => authService.logout(client.request));

    expect(client.store.getState()).toMatchObject({
      status: "unauthenticated",
      user: null,
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    pending.resolve(json(auth));

    await Promise.all([refresh, logout]);
    expect(
      fetcher.mock.calls.map(([url]) => String(url).split("/").at(-1)),
    ).toEqual(["refresh", "logout"]);
    expect(client.store.getState().status).toBe("unauthenticated");
  });

  it("serializes account login after refresh and publishes only the newer generation", async () => {
    const pending = deferred<Response>();
    const other = {
      user: { ...user, id: "444444444444444444444444", name: "Other" },
      accessToken: "synthetic-other",
    };
    const { client, fetcher } = setupClient(async (url) =>
      String(url).endsWith("/auth/refresh") ? pending.promise : json(other),
    );
    const refresh = client.refresh();

    await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));

    const login = client.credentials(() =>
      authService.login(client.request, {
        email: user.email,
        password: "exact",
      }),
    );

    expect(client.store.getState().user).toBeNull();
    pending.resolve(json(auth));

    await Promise.all([refresh, login]);
    expect(
      fetcher.mock.calls.map(([url]) => String(url).split("/").at(-1)),
    ).toEqual(["refresh", "login"]);
    expect(client.store.getState()).toMatchObject({
      user: other.user,
      accessToken: other.accessToken,
    });
  });

  it("logout fails honestly while old private state stays retired and retry is possible", async () => {
    const { client, fetcher } = setupClient(async () =>
      failure("SERVICE_UNAVAILABLE", 503),
    );

    await expect(
      client.logout(() => authService.logout(client.request)),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(client.store.getState()).toMatchObject({
      status: "temporary-error",
      accessToken: null,
      user: null,
    });
    fetcher.mockResolvedValueOnce(new Response(null, { status: 204 }));

    await client.logout(() => authService.logout(client.request));
    expect(client.store.getState().status).toBe("unauthenticated");
  });

  it("obsolete auth failure cannot clear a newer identity", async () => {
    const { client } = setupClient();
    const obsolete = client.store.getState().sessionGeneration;
    const newer = client.store.getState().retire();

    client.store
      .getState()
      .publish(newer, { ...auth, accessToken: "synthetic-new" });
    client.store
      .getState()
      .fail(obsolete, new ClientError("Obsolete", "OBSOLETE", "session"), true);
    client.store.getState().publish(obsolete, auth);

    expect(client.store.getState().accessToken).toBe("synthetic-new");
  });

  it("retires queries/mutations and a late private fetch cannot repopulate cache", async () => {
    const pending = deferred<Response>();
    const { client } = setupClient(() => pending.promise);
    const key = ["private", 0, "files"];

    client.queryClient.setQueryData(["private", 0, "existing"], file);

    const query = client.queryClient.fetchQuery({
      queryKey: key,
      queryFn: ({ signal }) => fileService.get(client.request, file.id, signal),
    });
    const assertion = expect(query).rejects.toThrow();

    client.store.getState().retire();
    pending.resolve(json(file));

    await assertion;
    await Promise.resolve();
    expect(
      client.queryClient.getQueriesData({ queryKey: ["private"] }),
    ).toHaveLength(0);
  });

  it("separate mounted-app instances never share auth or Query state", () => {
    const first = setupClient().client;
    const second = createClient("http://localhost:8080/api", vi.fn());

    first.queryClient.setQueryData(["private", 0], file);

    expect(second.store.getState().user).toBeNull();
    expect(second.queryClient.getQueryCache().getAll()).toHaveLength(0);
  });
});
