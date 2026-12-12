import {
  act,
  renderHook,
  render,
  waitFor,
  fireEvent,
  screen,
} from "@testing-library/react";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import useAuth from "@hooks/auth/useAuth";
import useLogin from "@hooks/auth/useLogin";
import useRegister from "@hooks/auth/useRegister";
import useFile from "@hooks/files/useFile";
import useFiles from "@hooks/files/useFiles";
import useUpload from "@hooks/files/useUpload";
import useUpdateFile from "@hooks/files/useUpdateFile";
import useRemoveFile from "@hooks/files/useRemoveFile";
import useAsk from "@hooks/rag/useAsk";

import AppProvider from "@providers/AppProvider";

import { createClient } from "@services/http/client";
import fileService from "@services/file.service";

import { fileKeys } from "@config/query.config";

import {
  auth,
  file,
  user,
  json,
  stream,
  frame,
  successFrames,
  setupClient,
  deferred,
  failure,
} from "./fixtures";
import { createWrapper } from "./wrapper";

describe("provider lifetime and authentication hooks", () => {
  it("renders a neutral server shell without private I/O", () => {
    const fetcher = vi.fn<typeof fetch>();
    const client = createClient("http://localhost:8080/api", fetcher);

    expect(
      renderToString(
        <AppProvider client={client}>
          <p>Neutral</p>
        </AppProvider>,
      ),
    ).toContain("Neutral");
    expect(fetcher).not.toHaveBeenCalled();
    expect(client.store.getState().status).toBe("restoring");
  });

  it("StrictMode restoration coalesces and private queries wait for restoration", async () => {
    const pending = deferred<Response>();
    const fetcher = vi.fn<typeof fetch>(async (url) =>
      String(url).endsWith("/auth/refresh")
        ? pending.promise
        : json({ files: [file], total: 1, limit: 50, offset: 0 }),
    );
    const client = createClient("http://localhost:8080/api", fetcher);

    function Files() {
      const { page } = useFiles();

      return <p>{page?.files[0]?.name ?? "Waiting"}</p>;
    }

    const view = render(
      <StrictMode>
        <AppProvider client={client}>
          <Files />
        </AppProvider>
      </StrictMode>,
    );

    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    expect(screen.getByText("Waiting")).toBeTruthy();

    await act(async () => pending.resolve(json(auth)));
    await screen.findByText(file.name);

    expect(
      fetcher.mock.calls.filter(([url]) =>
        String(url).endsWith("/auth/refresh"),
      ),
    ).toHaveLength(1);
    view.unmount();
    await act(async () => {
      await Promise.resolve();
    });
    expect(client.store.getState().user).toBeNull();
    expect(client.queryClient.getQueryCache().getAll()).toHaveLength(0);
  });

  it("temporary restore failure keeps private reads gated and supports explicit recovery", async () => {
    const fetcher = vi.fn<typeof fetch>(async () =>
      failure("SERVICE_UNAVAILABLE", 503),
    );
    const client = createClient("http://localhost:8080/api", fetcher);
    const wrapper = createWrapper(client);
    const { result } = renderHook(
      () => ({ auth: useAuth(), files: useFiles() }),
      { wrapper },
    );

    await act(async () => {
      await client.restore().catch(() => {});
    });
    expect(result.current.auth.status).toBe("temporary-error");
    expect(fetcher).toHaveBeenCalledTimes(1);

    fetcher.mockImplementation(async (url) =>
      String(url).endsWith("/auth/refresh")
        ? json(auth)
        : json({ files: [], total: 0, limit: 50, offset: 0 }),
    );

    await act(async () => {
      await result.current.auth.restore();
    });
    await waitFor(() => expect(result.current.files.page?.total).toBe(0));
    expect(result.current.auth.isAuthenticated).toBe(true);
  });

  it("login domain action suppresses same-turn duplicates and leaves no auth Query cache", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);
    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(client),
    });
    let first: Promise<void> = Promise.resolve();

    await act(async () => {
      first = result.current.login({ email: user.email, password: " exact " });

      await expect(
        result.current.login({ email: user.email, password: " exact " }),
      ).rejects.toMatchObject({ code: "ABORTED" });
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    await act(async () => {
      pending.resolve(json(auth));
      await first;
    });

    expect(result.current.user).toEqual(user);
    expect(client.queryClient.getMutationCache().getAll()).toHaveLength(0);
    expect(client.queryClient.getQueryCache().getAll()).toHaveLength(0);
  });

  it("RHF login validates before calling service and preserves exact password", async () => {
    const { client, fetcher } = setupClient(async () => json(auth));

    function LoginFixture() {
      const { register, submitLogin, errors } = useLogin();

      return (
        <form onSubmit={submitLogin}>
          <input aria-label="Email" {...register("email")} />
          <input aria-label="Password" {...register("password")} />
          <button>Submit</button>
          {errors.email && <p>Invalid email</p>}
        </form>
      );
    }

    render(<LoginFixture />, { wrapper: createWrapper(client) });
    fireEvent.click(screen.getByRole("button"));

    await screen.findByText("Invalid email");
    expect(fetcher).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: " TEST@EXAMPLE.COM " },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: " exact " },
    });
    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({
      email: user.email,
      password: " exact ",
    });
  });

  it("RHF registration enforces the long-password boundary before service dispatch", async () => {
    const { client, fetcher } = setupClient(async () => json(auth, 201));

    function RegisterFixture() {
      const { register, submitRegister, errors } = useRegister();

      return (
        <form onSubmit={submitRegister}>
          <input aria-label="Name" {...register("name")} />
          <input aria-label="Email" {...register("email")} />
          <input aria-label="Password" {...register("password")} />
          <button>Register</button>
          {errors.password && <p>Invalid password</p>}
        </form>
      );
    }

    render(<RegisterFixture />, { wrapper: createWrapper(client) });
    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Test" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: user.email },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "short" },
    });
    fireEvent.click(screen.getByRole("button"));

    await screen.findByText("Invalid password");
    expect(fetcher).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: " ".repeat(15) },
    });
    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
  });
});

describe("file domain hooks and canonical cache ownership", () => {
  it("gates invalid file IDs without dispatch", () => {
    const { client, fetcher } = setupClient();

    renderHook(() => useFile("bad"), { wrapper: createWrapper(client) });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("uses pagination keys and fetches exact resource without placeholder leakage", async () => {
    const { client, fetcher } = setupClient(async (url) =>
      json({
        files: [file],
        total: 100,
        limit: 10,
        offset: String(url).includes("offset=10") ? 10 : 0,
      }),
    );
    const { result, rerender } = renderHook(
      ({ offset }) => useFiles({ limit: 10, offset }),
      { initialProps: { offset: 0 }, wrapper: createWrapper(client) },
    );

    await waitFor(() => expect(result.current.page?.offset).toBe(0));
    rerender({ offset: 10 });
    expect(result.current.page).toBeUndefined();

    await waitFor(() => expect(result.current.page?.offset).toBe(10));
    expect(fetcher.mock.calls.map(([url]) => String(url))).toEqual([
      "http://localhost:8080/api/files?limit=10&offset=0",
      "http://localhost:8080/api/files?limit=10&offset=10",
    ]);
    expect(
      client.queryClient.getQueryData(fileKeys.list(0, 10, 0)),
    ).toBeDefined();
  });

  it("actual hook invokes file service, suppresses late account data and removes old cache", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);
    const service = vi.spyOn(fileService, "get");
    const { result } = renderHook(() => useFile(file.id), {
      wrapper: createWrapper(client),
    });

    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));

    act(() => {
      client.store.getState().retire();
    });
    await act(async () => pending.resolve(json(file)));

    expect(result.current.file).toBeUndefined();
    expect(
      client.queryClient
        .getQueriesData({ queryKey: ["private"] })
        .filter(([, data]) => data !== undefined),
    ).toHaveLength(0);
    expect(service).toHaveBeenCalled();
  });

  it("unmount aborts actual query transport without a retry", async () => {
    const { client, fetcher } = setupClient(() => new Promise(() => {}));
    const { unmount } = renderHook(() => useFile(file.id), {
      wrapper: createWrapper(client),
    });

    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    unmount();
    expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });

  it("upload suppresses duplicates, invalidates lists and hides result on retirement", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);
    const invalidation = vi.spyOn(client.queryClient, "invalidateQueries");
    const { result } = renderHook(() => useUpload(), {
      wrapper: createWrapper(client),
    });
    const input = {
      file: new File(["hello"], "test.txt", { type: "text/plain" }),
    };
    let first: ReturnType<typeof result.current.upload> | undefined;

    await act(async () => {
      first = result.current.upload(input);
      await expect(result.current.upload(input)).rejects.toMatchObject({
        code: "ABORTED",
      });
    });
    await act(async () => {
      pending.resolve(json(file, 201));
      await first;
    });

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.file).toEqual(file);
    expect(invalidation).toHaveBeenCalledWith({ queryKey: fileKeys.lists(0) });

    act(() => {
      client.store.getState().retire();
    });
    expect(result.current.file).toBeUndefined();
  });

  it("ambiguous upload failure invalidates canonical state without reupload", async () => {
    const { client, fetcher } = setupClient(async () => {
      throw new Error("ambiguous");
    });
    const invalidation = vi.spyOn(client.queryClient, "invalidateQueries");
    const { result } = renderHook(() => useUpload(), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await expect(
        result.current.upload({ file: new File(["hello"], "test.txt") }),
      ).rejects.toMatchObject({ code: "NETWORK_ERROR" });
    });

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(invalidation).toHaveBeenCalledWith({ queryKey: fileKeys.lists(0) });
  });

  it("metadata edit rejects unchanged form and invalidates only lists and affected detail", async () => {
    const { client, fetcher } = setupClient(async () =>
      json({ ...file, name: "New" }),
    );
    const invalidation = vi.spyOn(client.queryClient, "invalidateQueries");
    const { result } = renderHook(() => useUpdateFile(file), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await expect(
        result.current.update({ name: file.name }),
      ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
      await result.current.update({ name: "New" });
    });

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(
      invalidation.mock.calls.map(([options]) => options?.queryKey),
    ).toEqual([fileKeys.lists(0), fileKeys.detail(0, file.id)]);
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({
      name: "New",
    });
  });

  it("delete keeps canonical detail until acknowledged and suppresses duplicates", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);

    client.queryClient.setQueryData(fileKeys.detail(0, file.id), file);

    const { result } = renderHook(() => useRemoveFile(file.id), {
      wrapper: createWrapper(client),
    });
    let first: Promise<void> = Promise.resolve();

    await act(async () => {
      first = result.current.remove();
      await expect(result.current.remove()).rejects.toMatchObject({
        code: "ABORTED",
      });
    });
    expect(
      client.queryClient.getQueryData(fileKeys.detail(0, file.id)),
    ).toEqual(file);

    await act(async () => {
      pending.resolve(new Response(null, { status: 204 }));
      await first;
    });
    expect(
      client.queryClient.getQueryData(fileKeys.detail(0, file.id)),
    ).toBeUndefined();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
});

describe("actual Ask hook lifecycle", () => {
  it("does not auto-Ask on mount/StrictMode and commits valid sources only", async () => {
    const { client, fetcher } = setupClient(async () =>
      stream(successFrames()),
    );
    const { result } = renderHook(() => useAsk(file), {
      wrapper: createWrapper(client),
    });

    expect(fetcher).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.ask("why");
    });
    expect(result.current.exchanges[0]).toMatchObject({
      question: "why",
      status: "answered",
      citations: [expect.objectContaining({ sourceId: "S1" })],
    });
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({
      question: "why",
    });
  });

  it("keeps failed EOF provisional and retries only after explicit action", async () => {
    const { client, fetcher } = setupClient(async () =>
      stream(frame("delta", { text: "Provisional" })),
    );
    const { result } = renderHook(() => useAsk(file), {
      wrapper: createWrapper(client),
    });

    await act(async () => {
      await result.current.ask("why");
    });
    expect(result.current.exchanges[0]).toMatchObject({
      status: "failed",
      citations: [],
      text: "Provisional",
    });
    expect(fetcher).toHaveBeenCalledTimes(1);

    fetcher.mockResolvedValueOnce(stream(successFrames()));

    await act(async () => {
      await result.current.ask("why");
    });
    expect(result.current.exchanges).toHaveLength(2);
    expect(result.current.exchanges[1].status).toBe("answered");
  });

  it.each([
    "stop",
    "unmount",
    "file",
    "revision",
    "session",
    "delete",
  ] as const)(
    "retires pending Ask on %s and never publishes late success",
    async (reason) => {
      let streamController:
        ReadableStreamDefaultController<Uint8Array> | undefined;
      const cancel = vi.fn();
      const { client, fetcher } = setupClient(
        async () =>
          new Response(
            new ReadableStream({
              start: (controller) => {
                streamController = controller;
                controller.enqueue(
                  new TextEncoder().encode(
                    frame("delta", { text: "Provisional" }),
                  ),
                );
              },
              cancel,
            }),
            { headers: { "Content-Type": "text/event-stream" } },
          ),
      );
      const { result, rerender, unmount } = renderHook(
        ({ selected }) => useAsk(selected),
        { initialProps: { selected: file }, wrapper: createWrapper(client) },
      );
      let pending: Promise<void> = Promise.resolve();

      act(() => {
        pending = result.current.ask("why");
      });
      await waitFor(() =>
        expect(result.current.exchanges[0]?.text).toBe("Provisional"),
      );

      await act(async () => {
        if (reason === "stop") {
          result.current.stop();
        } else if (reason === "unmount") {
          unmount();
        } else if (reason === "file") {
          rerender({ selected: { ...file, id: "444444444444444444444444" } });
        } else if (reason === "revision") {
          rerender({
            selected: { ...file, revisionId: "444444444444444444444444" },
          });
        } else if (reason === "session") {
          const generation = client.store.getState().retire();
          client.store.getState().publish(generation, {
            ...auth,
            user: { ...user, id: "555555555555555555555555" },
          });
        } else {
          client.retireFile(file.id);
        }
      });

      await act(async () => {
        await pending;
      });
      expect(fetcher).toHaveBeenCalledTimes(1);
      expect(cancel).toHaveBeenCalled();
      expect(streamController).toBeDefined();

      if (reason !== "unmount") {
        expect(
          result.current.exchanges.every(
            (exchange) => exchange.status === "canceled",
          ),
        ).toBe(true);
      }
    },
  );

  it("suppresses duplicate Ask while a reader is active", async () => {
    const { client, fetcher } = setupClient(
      async () =>
        new Response(new ReadableStream(), {
          headers: { "Content-Type": "text/event-stream" },
        }),
    );
    const { result } = renderHook(() => useAsk(file), {
      wrapper: createWrapper(client),
    });
    let first: Promise<void> = Promise.resolve();

    act(() => {
      first = result.current.ask("first");
    });

    await act(async () => {
      await result.current.ask("duplicate");
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.exchanges).toHaveLength(1);

    await act(async () => {
      result.current.stop();
      await first;
    });
  });

  it.each(["processing", "failed", "deleting"] as const)(
    "gates %s files",
    async (status) => {
      const { client, fetcher } = setupClient();
      const { result } = renderHook(() => useAsk({ ...file, status }), {
        wrapper: createWrapper(client),
      });

      await act(async () => {
        await result.current.ask("why");
      });
      expect(fetcher).not.toHaveBeenCalled();
    },
  );
});
