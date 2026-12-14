import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { focusManager, onlineManager } from "@tanstack/react-query";

import useProjects from "@hooks/projects/useProjects";
import useProjectAction from "@hooks/projects/useProjectAction";
import ProjectWorkspace from "@components/Project/ProjectWorkspace";
import SiteHeader from "@components/Layout/SiteHeader";
import { projectKeys } from "@config/query.config";
import { formatProjectDate } from "@utils/projectDate";
import { auth, deferred, failure, json, setupClient } from "./fixtures";
import { member, memberPage, project } from "./projectFixtures";
import { createWrapper } from "./wrapper";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
const projects = Array.from({ length: 12 }, (_, index) => ({
  ...project,
  id: (index + 100).toString(16).padStart(24, "0"),
  name:
    index === 0
      ? "Company Policies"
      : index === 1
        ? "A very long project title ".repeat(6)
        : "Project " + (index + 1),
  description:
    index === 1
      ? ""
      : "HR, compliance, and operational policies. ".repeat(
          index === 2 ? 8 : 1,
        ),
}));
const page = (offset = 0, items = projects, total = items.length) => ({
  projects: items.slice(offset, offset + 5),
  total,
  limit: 5,
  offset,
});
const tick = async (milliseconds = 1) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds);
  });
};

afterEach(() => {
  focusManager.setFocused(undefined);
  onlineManager.setOnline(true);
  vi.restoreAllMocks();
});

describe("Workspace project listing queries", () => {
  it("uses 15-second freshness/polling, retains cards during a pending refresh, stops unobserved and preserves gcTime/global defaults", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 14, 10));
    focusManager.setFocused(true);
    const pending = deferred<Response>();
    let calls = 0;
    const { client, fetcher } = setupClient(async () =>
      ++calls === 1 ? json(page()) : pending.promise,
    );
    const view = renderHook(() => ({ ...useProjects() }), {
      wrapper: createWrapper(client),
    });
    await tick();
    expect(view.result.current.data?.projects).toHaveLength(5);
    const original = view.result.current.data;
    const query = client.queryClient
      .getQueryCache()
      .find({ queryKey: projectKeys.infiniteList(0, 5) })!;
    expect(query.options).toMatchObject({
      staleTime: 15000,
      refetchInterval: 15000,
      refetchIntervalInBackground: false,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    });
    expect(query.gcTime).toBe(300000);
    expect(client.queryClient.getDefaultOptions().queries).toMatchObject({
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    });
    expect(query.isStaleByTime(15000)).toBe(false);
    await tick(14998);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await tick(2);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(view.result.current.isFetching).toBe(true);
    expect(view.result.current.data).toBe(original);
    await act(async () => {
      pending.resolve(json(page()));
    });
    await tick();
    expect(view.result.current.data?.projects).toEqual(original?.projects);
    view.unmount();
    const settled = fetcher.mock.calls.length;
    await tick(30000);
    expect(fetcher).toHaveBeenCalledTimes(settled);
    expect(
      client.queryClient.getQueryData(projectKeys.infiniteList(0, 5)),
    ).toBeTruthy();
    client.queryClient.clear();
  });

  it("pauses hidden-tab polling and refetches on visibility/focus or reconnect only when stale", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 14, 10));
    let visibility: DocumentVisibilityState = "visible";
    vi.spyOn(document, "visibilityState", "get").mockImplementation(
      () => visibility,
    );
    focusManager.setFocused(undefined);
    const { client, fetcher } = setupClient(async () => json(page()));
    const view = renderHook(() => ({ ...useProjects() }), {
      wrapper: createWrapper(client),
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
      onlineManager.setOnline(false);
      onlineManager.setOnline(true);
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
    client.queryClient.clear();
  });

  it("shares in-flight loads, fetches bounded sequential offsets, deduplicates overlaps and refetches from the first page", async () => {
    const second = deferred<Response>();
    let holdSecond = true;
    const { client, fetcher } = setupClient(async (url) => {
      const offset = Number(new URL(String(url)).searchParams.get("offset"));
      if (offset === 5 && holdSecond) {
        holdSecond = false;
        return second.promise;
      }
      return json(page(offset));
    });
    const view = renderHook(() => ({ ...useProjects() }), {
      wrapper: createWrapper(client),
    });
    await waitFor(() =>
      expect(view.result.current.data?.projects).toHaveLength(5),
    );
    let first: Promise<unknown> = Promise.resolve(),
      duplicate: Promise<unknown> = Promise.resolve();
    act(() => {
      first = view.result.current.fetchNextPage({ cancelRefetch: false });
      duplicate = view.result.current.fetchNextPage({ cancelRefetch: false });
    });
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
    await act(async () => {
      second.resolve(
        json({ ...page(5), projects: [projects[4], ...projects.slice(6, 10)] }),
      );
      await Promise.all([first, duplicate]);
    });
    await waitFor(() =>
      expect(view.result.current.data?.projects).toHaveLength(9),
    );
    await act(async () => {
      await view.result.current.fetchNextPage({ cancelRefetch: false });
    });
    await waitFor(() =>
      expect(view.result.current.data?.projects).toHaveLength(11),
    );
    expect(view.result.current.data?.projects.map((item) => item.id)).toEqual(
      [...projects.slice(0, 5), ...projects.slice(6)].map((item) => item.id),
    );
    await waitFor(() => expect(view.result.current.hasNextPage).toBe(false));
    expect(
      fetcher.mock.calls.map(([url]) =>
        new URL(String(url)).searchParams.get("offset"),
      ),
    ).toEqual(["0", "5", "10"]);
    expect(
      fetcher.mock.calls.every(
        ([url]) => new URL(String(url)).searchParams.get("limit") === "5",
      ),
    ).toBe(true);
    await act(async () => {
      await view.result.current.refetch({ cancelRefetch: false });
    });
    expect(
      fetcher.mock.calls
        .slice(3)
        .map(([url]) => new URL(String(url)).searchParams.get("offset")),
    ).toEqual(["0", "5", "10"]);
    view.unmount();
    client.queryClient.clear();
  });

  it("preserves list invalidation for CRUD and isolates retired sessions from delayed pages", async () => {
    const pending = deferred<Response>();
    let hold = false;
    const { client, fetcher } = setupClient(async (_url, options) =>
      options?.method === "POST"
        ? json(project, 201)
        : hold
          ? pending.promise
          : json(page()),
    );
    const view = renderHook(
      () => ({ list: useProjects(), action: useProjectAction() }),
      { wrapper: createWrapper(client) },
    );
    await waitFor(() =>
      expect(view.result.current.list.data?.projects).toHaveLength(5),
    );
    await act(async () => {
      await view.result.current.action.mutateAsync({
        kind: "create",
        input: { name: "New" },
      });
    });
    expect(
      fetcher.mock.calls.filter(([, options]) => options?.method === "GET"),
    ).toHaveLength(2);
    hold = true;
    let task: Promise<unknown> = Promise.resolve();
    act(() => {
      task = view.result.current.list.fetchNextPage({ cancelRefetch: false });
    });
    await waitFor(() =>
      expect(view.result.current.list.isFetchingNextPage).toBe(true),
    );
    act(() => {
      client.store.getState().retire();
    });
    expect(view.result.current.list.data).toBeUndefined();
    await act(async () => {
      pending.resolve(json(page(5)));
      await task;
    });
    expect(view.result.current.list.data).toBeUndefined();
    act(() => {
      hold = false;
      const generation = client.store.getState().sessionGeneration;
      client.store.getState().publish(generation, {
        ...auth,
        user: { ...auth.user, id: "999999999999999999999999" },
      });
    });
    await waitFor(() =>
      expect(view.result.current.list.data?.projects).toHaveLength(5),
    );
    expect(view.result.current.list.data?.projects).not.toContainEqual(
      projects[5],
    );
    view.unmount();
    client.queryClient.clear();
  });

  it("keeps loaded cards on next-page failure and allows an explicit bounded retry", async () => {
    let fail = true;
    const { client } = setupClient(async (url) =>
      new URL(String(url)).searchParams.get("offset") === "0"
        ? json(page())
        : fail
          ? failure("INVALID_REQUEST", 400)
          : json(page(5)),
    );
    const view = renderHook(() => ({ ...useProjects() }), {
      wrapper: createWrapper(client),
    });
    await waitFor(() =>
      expect(view.result.current.data?.projects).toHaveLength(5),
    );
    await act(async () => {
      await view.result.current.fetchNextPage({ cancelRefetch: false });
    });
    await waitFor(() =>
      expect(view.result.current.isFetchNextPageError).toBe(true),
    );
    expect(view.result.current.data?.projects).toHaveLength(5);
    fail = false;
    await act(async () => {
      await view.result.current.fetchNextPage({ cancelRefetch: false });
    });
    await waitFor(() =>
      expect(view.result.current.data?.projects).toHaveLength(10),
    );
    expect(view.result.current.isFetchNextPageError).toBe(false);
    view.unmount();
    client.queryClient.clear();
  });
});

describe("Workspace project presentation and progressive loading", () => {
  it("tracks existing complete member cache without requests and keeps card actions separate from its link", async () => {
    const { client, fetcher } = setupClient(async () =>
      json(page(0, projects.slice(0, 5))),
    );
    const view = render(<ProjectWorkspace />, {
      wrapper: createWrapper(client),
    });
    const list = await screen.findByRole("list", { name: "Projects" });
    const card = within(list).getAllByRole("listitem")[0];
    const link = within(card).getByRole("link", { name: projects[0].name });
    expect(link.getAttribute("href")).toBe("/projects/" + projects[0].id);
    expect(within(card).getAllByRole("link")).toHaveLength(1);
    const key = projectKeys.members(0, projects[0].id);
    act(() => {
      client.queryClient.setQueryData(
        key,
        memberPage([{ ...member, projectId: projects[0].id }]),
      );
    });
    expect(card.querySelector(".lucide-folder-closed")).toBeTruthy();
    act(() => {
      void client.queryClient.invalidateQueries({ queryKey: key });
    });
    expect(card.querySelector(".lucide-folder-closed")).toBeNull();
    act(() => {
      client.queryClient.setQueryData(key, memberPage([]));
    });
    expect(card.querySelector(".lucide-folder")).toBeTruthy();
    act(() => {
      client.queryClient.setQueryData(
        projectKeys.members(1, projects[0].id),
        memberPage([member]),
      );
    });
    expect(card.querySelector(".lucide-folder-closed")).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
    const edit = within(card).getByRole("button", {
      name: "Edit " + projects[0].name,
    });
    expect(link.contains(edit)).toBe(false);
    fireEvent.click(edit);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeTruthy();
    view.unmount();
    client.queryClient.clear();
  });
  it("loads every project via intersection, retains ordering/count, and has no Refresh/Previous/Next controls or membership requests", async () => {
    let intersect: IntersectionObserverCallback = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          intersect = callback;
        }
        observe() {}
        disconnect() {
          disconnect();
        }
      },
    );
    const { client, fetcher } = setupClient(async (url) =>
      json(page(Number(new URL(String(url)).searchParams.get("offset")))),
    );
    const view = render(
      <>
        <SiteHeader />
        <main className="workspace">
          <ProjectWorkspace />
        </main>
      </>,
      { wrapper: createWrapper(client) },
    );
    const list = await screen.findByRole("list", { name: "Projects" });
    expect(screen.getByRole("heading", { name: "Projects" })).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Refresh projects" }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Previous" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    for (const count of [10, 12]) {
      act(() => {
        intersect(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          {} as IntersectionObserver,
        );
      });
      await waitFor(() =>
        expect(within(list).getAllByRole("listitem")).toHaveLength(count),
      );
    }
    expect(screen.getByText("1–12 of 12")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Load more projects" }),
    ).toBeNull();
    expect(
      within(list)
        .getAllByRole("link")
        .filter((link) => link.getAttribute("title"))
        .map((link) => link.getAttribute("title")),
    ).toEqual(projects.map((item) => item.name.trim()));
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(
      fetcher.mock.calls.every(
        ([url]) => new URL(String(url)).pathname === "/api/projects",
      ),
    ).toBe(true);
    expect(list.querySelectorAll(".lucide-folder")).toHaveLength(12);
    expect(list.querySelectorAll(".lucide-calendar-days")).toHaveLength(0);
    expect(list.querySelectorAll(".lucide-move-right")).toHaveLength(12);
    expect(list.querySelector("time")?.getAttribute("datetime")).toBe(
      projects[0].updatedAt,
    );
    view.unmount();
    expect(disconnect).toHaveBeenCalled();
    client.queryClient.clear();
  });

  it("retains real card markup for offline visual review with mixed description lengths", async () => {
    const { client } = setupClient(async () =>
      json(page(0, projects.slice(0, 5))),
    );
    client.queryClient.setQueryData(
      projectKeys.members(0, projects[0].id),
      memberPage([{ ...member, projectId: projects[0].id }]),
    );
    client.queryClient.setQueryData(
      projectKeys.members(0, projects[1].id),
      memberPage([]),
    );
    const view = render(
      <>
        <SiteHeader />
        <main id="main-content" className="workspace">
          <ProjectWorkspace />
        </main>
      </>,
      { wrapper: createWrapper(client) },
    );
    await screen.findByRole("list", { name: "Projects" });
    if (process.env.SCOPE_PROJECTS_EVIDENCE === "1") {
      const directory = resolve(
        process.cwd(),
        "../.stage01/workspace-projects",
      );
      await mkdir(directory, { recursive: true });
      await writeFile(
        resolve(directory, "markup.html"),
        document.body.innerHTML,
      );
    }
    view.unmount();
    client.queryClient.clear();
  });
});

describe("Canonical project date in local calendar time", () => {
  const now = new Date(2026, 11, 14, 10, 37);
  it("uses Today and a 12-hour local clock", () => {
    expect(
      formatProjectDate(new Date(2026, 11, 14, 10, 37).toISOString(), now),
    ).toBe("Today, 10:37 AM");
    expect(
      formatProjectDate(new Date(2026, 11, 14, 0, 5).toISOString(), now),
    ).toBe("Today, 12:05 AM");
  });
  it.each([
    [1, "st"],
    [2, "nd"],
    [3, "rd"],
    [11, "th"],
    [12, "th"],
    [13, "th"],
    [21, "st"],
    [22, "nd"],
    [23, "rd"],
    [31, "st"],
  ])("uses the ordinal for day %i", (day, suffix) => {
    expect(
      formatProjectDate(new Date(2026, 0, day, 18, 30).toISOString(), now),
    ).toBe(day + suffix + " Jan, 06:30 PM");
  });
  it("includes another year and respects local midnight instead of UTC-day equality", () => {
    expect(
      formatProjectDate(new Date(2025, 11, 21, 21, 15).toISOString(), now),
    ).toBe("21st Dec 2025, 09:15 PM");
    expect(
      formatProjectDate(new Date(2026, 11, 13, 23, 59).toISOString(), now),
    ).toBe("13th Dec, 11:59 PM");
  });
});
