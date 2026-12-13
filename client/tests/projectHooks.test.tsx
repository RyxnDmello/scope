import { describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";

import useAsk from "@hooks/rag/useAsk";
import useReplaceFile from "@hooks/files/useReplaceFile";
import useFile from "@hooks/files/useFile";
import useFileAvailability from "@hooks/files/useFileAvailability";
import useProjectAction from "@hooks/projects/useProjectAction";
import useUpload from "@hooks/files/useUpload";
import useUpdateFile from "@hooks/files/useUpdateFile";

import { projectKeys, fileKeys } from "@config/query.config";

import {
  auth,
  citation,
  deferred,
  failure,
  file,
  frame,
  json,
  setupClient,
  stream,
} from "./fixtures";
import { project, member, memberPage } from "./projectFixtures";
import { createWrapper } from "./wrapper";

const target = {
  kind: "project" as const,
  projectId: project.id,
  files: [member],
};

const answer = () =>
  stream(
    frame("delta", { text: "Fact [S1]" }) +
      frame("citations", { citations: [citation] }) +
      frame("done", { status: "answered" }),
  );
describe("A04 fresh snapshots and exchange retirement", () => {
  it("always fetches a complete fresh snapshot before question-only POST, ignoring cached members", async () => {
    const { client, fetcher } = setupClient(async (_url, options) =>
      options?.method === "GET" ? json(memberPage()) : answer(),
    );
    client.queryClient.setQueryData(
      projectKeys.members(0, project.id),
      memberPage([]),
    );
    const { result } = renderHook(() => useAsk(target), {
      wrapper: createWrapper(client),
    });
    await act(async () => {
      await result.current.ask("Question?");
    });
    expect(fetcher.mock.calls.map(([, options]) => options?.method)).toEqual([
      "GET",
      "POST",
    ]);
    expect(fetcher.mock.calls[0][0]).toContain("/files?limit=20&offset=0");
    expect(fetcher.mock.calls[1][0]).toContain(
      "/projects/" + project.id + "/ask",
    );
    expect(JSON.parse(String(fetcher.mock.calls[1][1]?.body))).toEqual({
      question: "Question?",
    });
    expect(result.current.exchanges[0]).toMatchObject({
      status: "answered",
      files: [{ fileId: member.id, revisionId: member.revisionId }],
    });
  });
  it.each(["empty", "incomplete", "failed"])(
    "blocks POST for %s fresh snapshot and exposes an explicit failure",
    async (kind) => {
      const { client, fetcher } = setupClient(async () =>
        kind === "failed"
          ? failure("SERVICE_UNAVAILABLE", 503)
          : json(
              kind === "empty" ? memberPage([]) : { ...memberPage(), total: 2 },
            ),
      );
      const { result } = renderHook(() => useAsk(target), {
        wrapper: createWrapper(client),
      });
      await act(async () => {
        await result.current.ask("Question?");
      });
      expect(fetcher).toHaveBeenCalledTimes(kind === "failed" ? 2 : 1);
      expect(
        fetcher.mock.calls.every(([, options]) => options?.method === "GET"),
      ).toBe(true);
      expect(result.current.exchanges[0].status).toBe("failed");
      expect(result.current.exchanges[0].citations).toEqual([]);
    },
  );
  it("does not POST after account retirement during snapshot fetch", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);
    const { result } = renderHook(() => useAsk(target), {
      wrapper: createWrapper(client),
    });
    let task: Promise<void> = Promise.resolve();
    act(() => {
      task = result.current.ask("Question?");
    });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    act(() => {
      const generation = client.store.getState().retire();
      client.store.getState().publish(generation, {
        ...auth,
        user: { ...auth.user, id: "999999999999999999999999" },
      });
    });
    await act(async () => {
      pending.resolve(json(memberPage()));
      await task;
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.exchanges).toEqual([]);
  });
  it("cancels snapshot work on unmount and prevents POST", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);
    const { result, unmount } = renderHook(() => useAsk(target), {
      wrapper: createWrapper(client),
    });
    let task: Promise<void> = Promise.resolve();
    act(() => {
      task = result.current.ask("Question?");
    });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    unmount();
    await act(async () => {
      pending.resolve(json(memberPage()));
      await task;
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });
  it("new members do not expand an existing snapshot; a changed captured revision retires it", async () => {
    const { client } = setupClient(async (_url, options) =>
      options?.method === "GET" ? json(memberPage()) : answer(),
    );
    const { result, rerender } = renderHook(
      ({ files }) => useAsk({ ...target, files }),
      { initialProps: { files: [member] }, wrapper: createWrapper(client) },
    );
    await act(async () => {
      await result.current.ask("Question?");
    });
    rerender({
      files: [member, { ...member, id: "777777777777777777777777" }],
    });
    expect(result.current.exchanges).toHaveLength(1);
    expect(result.current.exchanges[0].files).toHaveLength(1);
    rerender({
      files: [{ ...member, revisionId: "888888888888888888888888" }],
    });
    expect(result.current.exchanges).toEqual([]);
  });
  it.each(["file", "project"])(
    "retires completed project exchanges on %s retirement",
    async (kind) => {
      const { client } = setupClient(async (_url, options) =>
        options?.method === "GET" ? json(memberPage()) : answer(),
      );
      const { result } = renderHook(() => useAsk(target), {
        wrapper: createWrapper(client),
      });
      await act(async () => {
        await result.current.ask("Question?");
      });
      act(() => {
        if (kind === "file") {
          client.retireFile(member.id);
        } else {
          client.retireProject(project.id);
        }
      });
      expect(result.current.exchanges).toEqual([]);
    },
  );
  it("rejects snapshot/citation revision drift without retrying or trusting sources", async () => {
    const { client, fetcher } = setupClient(async (_url, options) =>
      options?.method === "GET"
        ? json(memberPage())
        : stream(
            frame("delta", { text: "Fact [S1]" }) +
              frame("citations", {
                citations: [
                  { ...citation, revisionId: "888888888888888888888888" },
                ],
              }) +
              frame("done", { status: "answered" }),
          ),
    );
    const { result } = renderHook(() => useAsk(target), {
      wrapper: createWrapper(client),
    });
    await act(async () => {
      await result.current.ask("Question?");
    });
    expect(result.current.exchanges[0]).toMatchObject({
      status: "failed",
      citations: [],
    });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
describe("A04 mutation fencing and reconciliation", () => {
  const replacement = new File(["new"], "replacement.txt", {
    type: "text/plain",
  });
  const current = {
    ...member,
    mimeType: "text/plain" as const,
    sizeBytes: replacement.size,
    revisionId: "888888888888888888888888",
  };
  it("keeps replacement pending across unmount, blocks duplicates and fences callbacks until fresh metadata", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(async (_url, options) =>
      options?.method === "PATCH" ? pending.promise : json(current),
    );
    const done = vi.fn();
    const wrapper = createWrapper(client);
    const first = renderHook(() => useReplaceFile(member, done), { wrapper });
    let task: Promise<unknown> = Promise.resolve();
    act(() => {
      task = first.result.current.mutateAsync(replacement).catch(() => {});
    });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    first.unmount();
    const second = renderHook(
      () => ({
        availability: useFileAvailability(member.id),
        mutation: useReplaceFile(member),
      }),
      { wrapper },
    );
    expect(second.result.current.availability.pending).toBe(true);
    await act(async () => {
      await expect(
        second.result.current.mutation.mutateAsync(replacement),
      ).rejects.toMatchObject({ code: "ABORTED" });
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(false);
    await act(async () => {
      pending.resolve(json(current));
      await task;
    });
    expect(done).not.toHaveBeenCalled();
    expect(second.result.current.availability.unavailable).toBe(true);
    const metadata = renderHook(() => useFile(member.id), { wrapper });
    await waitFor(() =>
      expect(metadata.result.current.file?.revisionId).toBe(current.revisionId),
    );
    await waitFor(() =>
      expect(second.result.current.availability.unavailable).toBe(false),
    );
  });
  it("keeps Ask blocked after an ambiguous replacement and failed refetch; explicit fresh metadata reconciles", async () => {
    let fresh = false;
    const { client } = setupClient(async (_url, options) =>
      options?.method === "PATCH"
        ? failure("FILE_CLEANUP_FAILED", 503)
        : fresh
          ? json({ ...member, status: "failed" })
          : failure("SERVICE_UNAVAILABLE", 503),
    );
    const wrapper = createWrapper(client);
    const hooks = renderHook(
      () => ({
        metadata: useFile(member.id),
        replacement: useReplaceFile(member),
        availability: useFileAvailability(member.id),
      }),
      { wrapper },
    );
    await waitFor(() =>
      expect(hooks.result.current.metadata.error).toBeTruthy(),
    );
    await act(async () => {
      await expect(
        hooks.result.current.replacement.mutateAsync(replacement),
      ).rejects.toMatchObject({ code: "FILE_CLEANUP_FAILED" });
    });
    expect(hooks.result.current.availability.unavailable).toBe(true);
    fresh = true;
    await act(async () => {
      await hooks.result.current.metadata.refetch();
    });
    expect(hooks.result.current.metadata.file?.status).toBe("failed");
    expect(hooks.result.current.availability.unavailable).toBe(false);
  });
  it("does not accept old metadata read as post-mutation reconciliation", async () => {
    const { client } = setupClient();
    const epoch = client.getMutationEpoch();
    client.beginFileMutation(member.id, project.id);
    client.finishFileMutation(member.id);
    client.reconcileFile(member.id, epoch);
    expect(client.isFileUnavailable(member.id)).toBe(true);
    client.reconcileFile(member.id, client.getMutationEpoch());
    expect(client.isFileUnavailable(member.id)).toBe(false);
  });
  it("does not run stale project mutation callbacks or cache invalidation after account change", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);
    const callback = vi.fn();
    const invalidate = vi.spyOn(client.queryClient, "invalidateQueries");
    const { result } = renderHook(() => useProjectAction(callback), {
      wrapper: createWrapper(client),
    });
    let task: Promise<unknown> = Promise.resolve();
    act(() => {
      task = result.current
        .mutateAsync({ kind: "create", input: { name: "New" } })
        .catch(() => {});
    });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    act(() => {
      client.store.getState().retire();
    });
    await act(async () => {
      pending.resolve(json(project, 201));
      await task;
    });
    expect(callback).not.toHaveBeenCalled();
    expect(invalidate).not.toHaveBeenCalled();
    expect(result.current.error).toBeNull();
  });
  it("member upload and metadata edit invalidate member caches without invalidating root files", async () => {
    const { client } = setupClient(async (_url, options) =>
      json(member, options?.method === "POST" ? 201 : 200),
    );
    const invalidation = vi.spyOn(client.queryClient, "invalidateQueries");
    const wrapper = createWrapper(client);
    const upload = renderHook(() => useUpload(undefined, project.id), {
      wrapper,
    });
    await act(async () => {
      await upload.result.current.upload({ file: replacement });
    });
    const edit = renderHook(() => useUpdateFile(member), { wrapper });
    await act(async () => {
      await edit.result.current.update({ name: "New name" });
    });
    const keys = invalidation.mock.calls.map(([options]) => options?.queryKey);
    expect(keys).toContainEqual(projectKeys.members(0, project.id));
    expect(keys).toContainEqual(projectKeys.detail(0, project.id));
    expect(keys).not.toContainEqual(fileKeys.lists(0));
  });
  it("fences a session change during pre-dispatch read cancellation", async () => {
    const gate = deferred<void>();
    const { client, fetcher } = setupClient();
    const cancel = vi
      .spyOn(client.queryClient, "cancelQueries")
      .mockImplementation(() => gate.promise);
    const { result } = renderHook(() => useReplaceFile(member), {
      wrapper: createWrapper(client),
    });
    let task: Promise<unknown> = Promise.resolve();
    act(() => {
      task = result.current
        .mutateAsync(replacement)
        .catch((error: unknown) => error);
    });
    await waitFor(() => expect(cancel).toHaveBeenCalled());
    act(() => {
      const generation = client.store.getState().retire();
      client.store.getState().publish(generation, auth);
    });
    await act(async () => {
      gate.resolve(undefined);
      await task;
    });
    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.error).toBeNull();
  });
});
