import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { act, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { focusManager, onlineManager } from "@tanstack/react-query";
import useFiles from "@hooks/files/useFiles";
import FileWorkspace from "@components/File/FileWorkspace";
import SiteHeader from "@components/Layout/SiteHeader";
import { fileKeys } from "@config/query.config";
import { formatFileDate } from "@utils/fileDate";
import { deferred, file, json, setupClient } from "./fixtures";
import { createWrapper } from "./wrapper";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
const page = { files: [file], total: 1, limit: 5, offset: 0 };
const tick = async (ms = 1) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};
afterEach(() => {
  focusManager.setFocused(undefined);
  onlineManager.setOnline(true);
  vi.restoreAllMocks();
});

describe("Standalone file listing freshness", () => {
  it("polls every 15 seconds, retains data during refresh, stops when unobserved and preserves retention/defaults", async () => {
    vi.useFakeTimers();
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(async () =>
      fetcher.mock.calls.length === 2 ? pending.promise : json(page),
    );
    const view = renderHook(() => ({ ...useFiles({ limit: 5, offset: 0 }) }), {
      wrapper: createWrapper(client),
    });
    await tick();
    const original = view.result.current.page;
    expect(original?.files).toHaveLength(1);
    const query = client.queryClient
      .getQueryCache()
      .find({ queryKey: fileKeys.list(0, 5, 0) })!;
    expect(query.options).toMatchObject({
      staleTime: 15000,
      refetchInterval: 15000,
      refetchIntervalInBackground: false,
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    });
    expect(query.gcTime).toBe(300000);
    expect(
      client.queryClient.getDefaultOptions().queries?.refetchOnWindowFocus,
    ).toBe(false);
    await tick(14998);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await tick(2);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(view.result.current.page).toBe(original);
    expect(view.result.current.isFetching).toBe(true);
    await act(async () => {
      pending.resolve(json(page));
    });
    await tick();
    view.unmount();
    await tick(30000);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(
      client.queryClient.getQueryData(fileKeys.list(0, 5, 0)),
    ).toBeTruthy();
    client.queryClient.clear();
  });
  it("pauses hidden/offline polling and refetches stale data on visibility, reconnect and remount", async () => {
    vi.useFakeTimers();
    let visibility: DocumentVisibilityState = "visible";
    vi.spyOn(document, "visibilityState", "get").mockImplementation(
      () => visibility,
    );
    const { client, fetcher } = setupClient(async () => json(page));
    const wrapper = createWrapper(client);
    const view = renderHook(() => ({ ...useFiles({ limit: 5, offset: 0 }) }), {
      wrapper,
    });
    await tick();
    visibility = "hidden";
    act(() => {
      window.dispatchEvent(new Event("visibilitychange"));
    });
    await tick(30000);
    expect(fetcher).toHaveBeenCalledTimes(1);
    visibility = "visible";
    act(() => {
      window.dispatchEvent(new Event("visibilitychange"));
    });
    await tick();
    expect(fetcher).toHaveBeenCalledTimes(2);
    act(() => {
      window.dispatchEvent(new Event("visibilitychange"));
    });
    await tick();
    expect(fetcher).toHaveBeenCalledTimes(2);
    act(() => {
      onlineManager.setOnline(false);
    });
    await tick(16000);
    expect(fetcher).toHaveBeenCalledTimes(2);
    act(() => {
      onlineManager.setOnline(true);
    });
    await tick();
    expect(fetcher).toHaveBeenCalledTimes(3);
    view.unmount();
    await tick(16000);
    const reopened = renderHook(
      () => ({ ...useFiles({ limit: 5, offset: 0 }) }),
      { wrapper },
    );
    expect(reopened.result.current.page?.files).toHaveLength(1);
    await tick();
    expect(fetcher).toHaveBeenCalledTimes(4);
    reopened.unmount();
    client.queryClient.clear();
  });
});

it("renders the standalone explorer without heading count/refresh and retains canonical dates, statuses and actions", async () => {
  const files = (["ready", "processing", "failed", "deleting"] as const).map(
    (status, index) => ({
      ...file,
      id: (index + 200).toString(16).padStart(24, "0"),
      name: status === "ready" ? "Assessment" : status + " document",
      mimeType:
        index === 2 ? ("text/plain" as const) : ("application/pdf" as const),
      status,
    }),
  );
  const { client } = setupClient(async () =>
    json({ ...page, files, total: files.length }),
  );
  const view = render(
    <>
      <SiteHeader />
      <main className="workspace">
        <section id="documents" aria-label="Standalone files">
          <FileWorkspace />
        </section>
      </main>
    </>,
    { wrapper: createWrapper(client) },
  );
  await screen.findByRole("table", { name: "Documents" });
  expect(screen.queryByRole("button", { name: "Refresh" })).toBeNull();
  expect(screen.queryByText("4 documents")).toBeNull();
  expect(screen.getByRole("button", { name: "Edit Assessment" })).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Replace Assessment" }),
  ).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Delete Assessment" }),
  ).toBeTruthy();
  expect(view.container.querySelector("time")?.getAttribute("datetime")).toBe(
    file.updatedAt,
  );
  expect(screen.getByText("Deleting — cleanup pending")).toBeTruthy();
  expect(
    view.container.querySelectorAll(".file-type-pdf .lucide-file"),
  ).toHaveLength(3);
  expect(
    view.container.querySelector(".file-type-pdf svg")?.getAttribute("fill"),
  ).toBe("currentColor");
  expect(
    view.container
      .querySelector(".file-type-icon:not(.file-type-pdf) svg")
      ?.getAttribute("fill"),
  ).toBe("none");
  if (process.env.SCOPE_FILES_EVIDENCE === "1") {
    const directory = resolve(process.cwd(), "../.stage01/workspace-files");
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, "markup.html"), document.body.innerHTML);
  }
  view.unmount();
  client.queryClient.clear();
});

describe("Full modified date in local time", () => {
  it.each([
    [1, "st"],
    [2, "nd"],
    [3, "rd"],
    [11, "th"],
    [13, "th"],
  ])(
    "formats day %i with full month/year and a 12-hour clock",
    (day, suffix) => {
      expect(
        formatFileDate(new Date(2026, 11, Number(day), 22, 30).toISOString()),
      ).toBe(`December ${day}${suffix}, 2026, 10:30 PM`);
    },
  );
});
