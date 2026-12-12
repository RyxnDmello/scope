import { describe, expect, it, vi } from "vitest";

import authService from "@services/auth.service";
import fileService from "@services/file.service";
import { createTransport } from "@services/http/transport";

import { parseEmpty, parseJson } from "@validators/response.validator";
import { fileSchema } from "@validators/file.validator";

import { auth, file, failure, json, setupClient, deferred } from "./fixtures";

describe("native transport wire contract", () => {
  it("reads the latest token and attaches it only to trusted protected requests", async () => {
    const { client, fetcher } = setupClient();
    await fileService.get(client.request, file.id);

    expect(
      new Headers(fetcher.mock.calls[0][1]?.headers).get("Authorization"),
    ).toBe("Bearer " + auth.accessToken);
    expect(fetcher.mock.calls[0][1]).toMatchObject({
      redirect: "error",
      credentials: "omit",
      cache: "no-store",
    });

    client.store
      .getState()
      .publish(0, { ...auth, accessToken: "synthetic-new" });
    await fileService.get(client.request, file.id);

    expect(
      new Headers(fetcher.mock.calls[1][1]?.headers).get("Authorization"),
    ).toBe("Bearer synthetic-new");
    await expect(
      client.request("https://foreign.test/files", {
        method: "GET",
        policy: "protected",
        status: 200,
        parse: parseJson(fileSchema),
      }),
    ).rejects.toMatchObject({ code: "INVALID_TARGET" });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it.each(["//foreign/path", "/../auth", "/%2fpath", "/files#x", "/files\\x"])(
    "rejects unsafe target %s without dispatch",
    async (path) => {
      const { client, fetcher } = setupClient();

      await expect(
        client.request(path, {
          method: "GET",
          policy: "protected",
          status: 200,
          parse: parseJson(fileSchema),
        }),
      ).rejects.toThrow();
      expect(fetcher).not.toHaveBeenCalled();
    },
  );

  it("cookie issuance uses include without bearer and exact credential JSON", async () => {
    const { client, fetcher } = setupClient(async () => json(auth));
    await authService.login(client.request, {
      email: " TEST@EXAMPLE.COM ",
      password: " ",
    });

    const options = fetcher.mock.calls[0][1];

    expect(options?.credentials).toBe("include");
    expect(new Headers(options?.headers).has("Authorization")).toBe(false);
    expect(JSON.parse(String(options?.body))).toEqual({
      email: "test@example.com",
      password: " ",
    });
  });

  it("never adds bearer to explicit public calls", async () => {
    const { client, fetcher } = setupClient();
    await client.request("/health", {
      method: "GET",
      policy: "public",
      status: 200,
      parse: parseJson(fileSchema),
    });

    expect(
      new Headers(fetcher.mock.calls[0][1]?.headers).has("Authorization"),
    ).toBe(false);
    expect(fetcher.mock.calls[0][1]?.credentials).toBe("omit");
  });

  it("preserves multipart browser boundary and handles 201", async () => {
    const { client, fetcher } = setupClient(async () => json(file, 201));
    await fileService.upload(client.request, {
      file: new File(["bytes"], "test.pdf"),
      name: "Test",
      description: "",
    });

    const options = fetcher.mock.calls[0][1];

    expect(new Headers(options?.headers).has("Content-Type")).toBe(false);
    expect(options?.body).toBeInstanceOf(FormData);
    expect([...(options?.body as FormData).keys()]).toEqual([
      "file",
      "name",
      "description",
    ]);
  });

  it("does not parse an empty delete or logout as JSON", async () => {
    const { client, fetcher } = setupClient(
      async () => new Response(null, { status: 204 }),
    );
    await fileService.remove(client.request, file.id);
    await authService.logout(client.request);

    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[1][1]?.body).toBeUndefined();
  });

  it("preserves structured API errors and hides malformed responses", async () => {
    const { client, fetcher } = setupClient(async () =>
      failure("FILE_BUSY", 409),
    );

    await expect(
      fileService.get(client.request, file.id),
    ).rejects.toMatchObject({ code: "FILE_BUSY", status: 409 });
    fetcher.mockResolvedValueOnce(
      new Response("<html>private internal failure</html>", { status: 401 }),
    );
    await expect(
      fileService.get(client.request, file.id),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
    expect(client.store.getState().status).toBe("authenticated");
  });

  it("aborts a pending private fetch and ignores a transport that finishes late", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);
    const controller = new AbortController();
    const result = fileService.get(client.request, file.id, controller.signal);

    controller.abort();

    await expect(result).rejects.toMatchObject({ code: "ABORTED" });
    expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(true);
    pending.resolve(json(file));
  });

  it("checks retirement after parsing a delayed response body", async () => {
    const body = deferred<unknown>();
    const response = json(file);
    vi.spyOn(response, "json").mockReturnValue(body.promise);
    const { client } = setupClient(async () => response);
    const result = fileService.get(client.request, file.id);

    await Promise.resolve();
    client.store.getState().retire();
    body.resolve(file);

    await expect(result).rejects.toMatchObject({ code: "ABORTED" });
  });

  it("bounds request timeout without leaking internal exceptions", async () => {
    vi.useFakeTimers();
    const { client } = setupClient(() => new Promise(() => {}));
    const result = client.request("/files", {
      method: "GET",
      policy: "protected",
      status: 200,
      timeoutMs: 20,
      parse: parseJson(fileSchema),
    });
    const assertion = expect(result).rejects.toMatchObject({
      code: "OPERATION_TIMEOUT",
    });

    await vi.advanceTimersByTimeAsync(20);
    await assertion;
  });
});

describe("one shared retry allowance", () => {
  it("coalesces concurrent expiry, refreshes once and replays each safe GET once", async () => {
    const refreshResponse = deferred<Response>();
    const { client, fetcher } = setupClient(async (_url, options) => {
      if (String(_url).endsWith("/auth/refresh")) {
        return refreshResponse.promise;
      }

      return new Headers(options?.headers).get("Authorization") ===
        "Bearer " + auth.accessToken
        ? failure("ACCESS_TOKEN_EXPIRED")
        : json(file);
    });
    const requests = [
      fileService.get(client.request, file.id),
      fileService.get(client.request, file.id),
    ];

    await vi.waitFor(() =>
      expect(
        fetcher.mock.calls.filter(([url]) =>
          String(url).endsWith("/auth/refresh"),
        ),
      ).toHaveLength(1),
    );
    refreshResponse.resolve(json({ ...auth, accessToken: "synthetic-new" }));

    await expect(Promise.all(requests)).resolves.toHaveLength(2);
    expect(fetcher).toHaveBeenCalledTimes(5);
  });

  it.each(["POST", "PATCH", "DELETE"] as const)(
    "recovers expired session but never replays %s",
    async (method) => {
      const { client, fetcher } = setupClient(async (url) =>
        String(url).endsWith("/auth/refresh")
          ? json({ ...auth, accessToken: "synthetic-new" })
          : failure("ACCESS_TOKEN_EXPIRED"),
      );

      await expect(
        client.request("/files", {
          method,
          policy: "protected",
          status: 204,
          parse: parseEmpty,
        }),
      ).rejects.toMatchObject({ code: "ACCESS_TOKEN_EXPIRED" });
      expect(fetcher).toHaveBeenCalledTimes(2);
      expect(client.store.getState().status).toBe("authenticated");
    },
  );

  it.each([400, 403, 404, 409, 413, 415, 422, 429])(
    "never retries HTTP %s",
    async (status) => {
      const { client, fetcher } = setupClient(async () =>
        failure("SAFE_FAILURE", status),
      );

      await expect(fileService.get(client.request, file.id)).rejects.toThrow();
      expect(fetcher).toHaveBeenCalledTimes(1);
    },
  );

  it("does not multiply retries across failure classes", async () => {
    const { client, fetcher } = setupClient();
    fetcher
      .mockResolvedValueOnce(failure("ACCESS_TOKEN_EXPIRED"))
      .mockResolvedValueOnce(json({ ...auth, accessToken: "synthetic-new" }))
      .mockResolvedValueOnce(failure("SERVICE_UNAVAILABLE", 503));

    await expect(
      fileService.get(client.request, file.id),
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it("retries a network or 5xx GET once", async () => {
    const { client, fetcher } = setupClient();
    fetcher.mockRejectedValueOnce(new Error("private socket detail"));

    await expect(fileService.get(client.request, file.id)).resolves.toEqual(
      file,
    );
    expect(fetcher).toHaveBeenCalledTimes(2);
    fetcher.mockResolvedValueOnce(failure("SERVICE_UNAVAILABLE", 503));

    await expect(fileService.get(client.request, file.id)).resolves.toEqual(
      file,
    );
    expect(fetcher).toHaveBeenCalledTimes(4);
  });

  it("invalid session retires without refresh", async () => {
    const { client, fetcher } = setupClient(async () =>
      failure("UNAUTHORIZED"),
    );

    await expect(fileService.get(client.request, file.id)).rejects.toThrow();
    expect(client.store.getState()).toMatchObject({
      status: "unauthenticated",
      accessToken: null,
      sessionGeneration: 1,
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("never recursively refreshes the cookie endpoint", async () => {
    const { client, fetcher } = setupClient(async () =>
      failure("REFRESH_TOKEN_INVALID"),
    );

    await expect(client.refresh()).rejects.toMatchObject({
      code: "REFRESH_TOKEN_INVALID",
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(client.store.getState().status).toBe("unauthenticated");
  });

  it("an aborted waiter does not cancel shared refresh for a live waiter", async () => {
    const refreshResponse = deferred<Response>();
    const { client, fetcher } = setupClient(async (url, options) =>
      String(url).endsWith("/auth/refresh")
        ? refreshResponse.promise
        : new Headers(options?.headers).get("Authorization")?.endsWith("one")
          ? failure("ACCESS_TOKEN_EXPIRED")
          : json(file),
    );
    const controller = new AbortController();
    const retired = fileService.get(client.request, file.id, controller.signal);
    const live = fileService.get(client.request, file.id);

    await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(3));
    controller.abort();

    await expect(retired).rejects.toMatchObject({ code: "ABORTED" });
    refreshResponse.resolve(json({ ...auth, accessToken: "synthetic-new" }));

    await expect(live).resolves.toEqual(file);
    expect(fetcher).toHaveBeenCalledTimes(4);
  });

  it("rejects protected dispatch while restoring without contacting server", async () => {
    const { client, fetcher } = setupClient();

    client.store.getState().retire("restoring");

    const request = createTransport({
      baseUrl: "http://localhost:8080/api",
      store: client.store,
      refresh: async () => {},
      fetcher,
    });

    await expect(fileService.get(request, file.id)).rejects.toMatchObject({
      code: "ABORTED",
    });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
