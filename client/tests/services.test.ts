import { describe, expect, it, vi } from "vitest";

import authService from "@services/auth.service";
import fileService from "@services/file.service";

import { auth, file, json, setupClient, user } from "./fixtures";

describe("independent domain services", () => {
  it("register, current user, metadata update and removal preserve actual contracts", async () => {
    const { client, fetcher } = setupClient();
    fetcher
      .mockResolvedValueOnce(json(auth, 201))
      .mockResolvedValueOnce(json(user))
      .mockResolvedValueOnce(json({ ...file, description: "Updated" }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    await expect(
      authService.register(client.request, {
        name: "Test",
        email: user.email,
        password: "exact password long",
      }),
    ).resolves.toEqual(auth);
    await expect(authService.auth(client.request)).resolves.toEqual(user);
    await expect(
      fileService.update(client.request, file.id.toUpperCase(), {
        description: "Updated",
      }),
    ).resolves.toMatchObject({
      description: "Updated",
      revisionId: file.revisionId,
    });
    await expect(
      fileService.remove(client.request, file.id),
    ).resolves.toBeUndefined();
    expect(
      fetcher.mock.calls.map(([url, options]) => [
        String(url),
        options?.method,
      ]),
    ).toEqual([
      ["http://localhost:8080/api/auth/register", "POST"],
      ["http://localhost:8080/api/auth", "GET"],
      ["http://localhost:8080/api/files/" + file.id, "PATCH"],
      ["http://localhost:8080/api/files/" + file.id, "DELETE"],
    ]);
  });

  it("validates before transport dispatch and rejects extra mutation fields", async () => {
    const { client, fetcher } = setupClient();

    expect(() =>
      fileService.update(client.request, file.id, { status: "ready" } as never),
    ).toThrow();
    expect(() => fileService.get(client.request, "invalid")).toThrow();
    expect(() =>
      fileService.list(client.request, { limit: 101, offset: 0 }),
    ).toThrow();
    expect(() =>
      authService.register(client.request, {
        name: "Test",
        email: user.email,
        password: "short",
      }),
    ).toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it.each(["get", "update"] as const)(
    "rejects foreign resource identity in %s response",
    async (operation) => {
      const { client } = setupClient(async () =>
        json({ ...file, id: "444444444444444444444444" }),
      );
      const result =
        operation === "get"
          ? fileService.get(client.request, file.id)
          : fileService.update(client.request, file.id, { name: "New" });

      await expect(result).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
    },
  );

  it("rejects upload success without acknowledged ready lifecycle", async () => {
    const { client } = setupClient(async () =>
      json({ ...file, status: "processing" }, 201),
    );

    await expect(
      fileService.upload(client.request, {
        file: new File(["hello"], "test.txt"),
      }),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  it("checks list response against requested pagination", async () => {
    const { client } = setupClient(async () =>
      json({ files: [file], total: 1, limit: 50, offset: 0 }),
    );

    await expect(
      fileService.list(client.request, { limit: 10, offset: 10 }),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });

  it("accepts injected transport without React or provider context", async () => {
    const request = vi.fn(async (_path, options) =>
      options.parse(json(file), new AbortController().signal),
    );

    await expect(fileService.get(request, file.id)).resolves.toEqual(file);
    expect(request).toHaveBeenCalledTimes(1);
  });
});
