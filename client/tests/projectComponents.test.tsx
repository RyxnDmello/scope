import { describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import ProjectWorkspace from "@components/Project/ProjectWorkspace";
import ProjectDetails from "@components/Project/ProjectDetails";
import { ProjectForm, DeleteProject } from "@components/Project/ProjectActions";
import FileWorkspace from "@components/File/FileWorkspace";
import FileDetails from "@components/File/FileDetails";
import ReplaceDialog from "@components/File/ReplaceDialog";
import AskPanel from "@components/Ask/AskPanel";
import AnswerMarkdown from "@components/Ask/AnswerMarkdown";

import { safeDestination } from "@utils/navigation";

import {
  citation,
  deferred,
  failure,
  file,
  frame,
  json,
  setupClient,
  stream,
} from "./fixtures";
import { member, memberPage, project } from "./projectFixtures";
import { createWrapper } from "./wrapper";

const navigation = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: navigation.replace }),
}));
describe("A04 complete functional MVP components", () => {
  it("creates and edits projects with real form validation and safe request bodies", async () => {
    const { client, fetcher } = setupClient(async (_url, options) =>
      json(project, options?.method === "POST" ? 201 : 200),
    );
    render(<ProjectForm />, { wrapper: createWrapper(client) });
    fireEvent.click(screen.getByRole("button", { name: "New project" }));
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    await screen.findByText("Enter a name for your project.");
    expect(
      screen.getByLabelText("Project name").getAttribute("aria-invalid"),
    ).toBe("true");
    expect(fetcher).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Project name"), {
      target: { value: " Policies " },
    });
    fireEvent.change(screen.getByLabelText("Description (optional)"), {
      target: { value: "Collection" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create project" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({
      name: "Policies",
      description: "Collection",
    });
    render(<ProjectForm project={project} />, {
      wrapper: createWrapper(client),
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Edit " + project.name }),
    );
    fireEvent.change(screen.getByLabelText("Description (optional)"), {
      target: { value: "Updated" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save project" }));
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
    expect(fetcher.mock.calls[1][1]?.method).toBe("PATCH");
  });
  it("progressively loads projects independently of standalone pagination", async () => {
    const { client, fetcher } = setupClient(async (url) => {
      const target = new URL(String(url));
      const offset = Number(target.searchParams.get("offset"));
      return target.pathname.endsWith("/projects")
        ? json({ projects: [project], total: 6, limit: 5, offset })
        : json({ files: [file], total: 6, limit: 5, offset });
    });
    render(
      <>
        <ProjectWorkspace />
        <FileWorkspace />
      </>,
      { wrapper: createWrapper(client) },
    );
    await screen.findByRole("list", { name: "Projects" });
    await screen.findByRole("navigation", { name: "Document pages" });
    fireEvent.click(screen.getByRole("button", { name: "Load more projects" }));
    await waitFor(() =>
      expect(
        fetcher.mock.calls.some(([url]) =>
          String(url).endsWith("/projects?limit=5&offset=5"),
        ),
      ).toBe(true),
    );
    expect(
      fetcher.mock.calls.filter(([url]) => String(url).includes("/files?")),
    ).toHaveLength(1);
    fireEvent.click(
      within(
        screen.getByRole("navigation", { name: "Document pages" }),
      ).getByRole("button", { name: "Next" }),
    );
    await waitFor(() =>
      expect(
        fetcher.mock.calls.some(([url]) =>
          String(url).endsWith("/files?limit=5&offset=5"),
        ),
      ).toBe(true),
    );
  });
  it("keeps healthy workspace sections usable when the other list fails", async () => {
    const { client } = setupClient(async (url) =>
      String(url).includes("/projects?")
        ? failure("SERVICE_UNAVAILABLE", 503)
        : json({ files: [file], total: 1, limit: 5, offset: 0 }),
    );
    render(
      <>
        <ProjectWorkspace />
        <FileWorkspace />
      </>,
      { wrapper: createWrapper(client) },
    );
    expect(await screen.findByRole("link", { name: file.name })).toBeTruthy();
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      expect.stringContaining("Projects will retry automatically"),
    );
  });
  it("shows all 20 members and all-state capacity, prevents upload/nonempty delete, and provides member Ask navigation", async () => {
    const states = ["ready", "processing", "failed", "deleting"] as const;
    const files = Array.from({ length: 20 }, (_, index) => ({
      ...member,
      id: (index + 1).toString(16).padStart(24, "0"),
      name: "Member " + index,
      status: states[index % 4],
    }));
    const { client } = setupClient(async (url) =>
      String(url).includes("/files?") ? json(memberPage(files)) : json(project),
    );
    render(<ProjectDetails projectId={project.id} />, {
      wrapper: createWrapper(client),
    });
    const list = await screen.findByRole("table", {
      name: "Project documents",
    });
    expect(within(list).getAllByRole("row").slice(1)).toHaveLength(20);
    expect(screen.getByText("20 / 20 files")).toBeTruthy();
    expect(
      screen.getByText("All lifecycle states count toward capacity"),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Upload" }).hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen
        .getByRole("button", { name: "Delete project " + project.name })
        .hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen.getByRole("link", { name: "Ask Project" }).getAttribute("href"),
    ).toBe("/projects/" + project.id + "/ask");
    expect(
      within(list)
        .getByRole("link", { name: "Member 19" })
        .getAttribute("href"),
    ).toContain("/files/");
  });
  it("requires empty-project delete confirmation and keeps server refusal authoritative", async () => {
    const { client, fetcher } = setupClient(async () =>
      failure("PROJECT_NOT_EMPTY", 409),
    );
    render(<DeleteProject project={project} total={0} />, {
      wrapper: createWrapper(client),
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Delete project " + project.name }),
    );
    expect(fetcher).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete project" }));
    await screen.findByRole("alert");
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("uses canonical membership for back navigation and canonical MIME despite a preserved filename extension", async () => {
    const current = { ...member, mimeType: "text/plain", status: "failed" };
    const { client } = setupClient(async () => json(current));
    render(<FileDetails fileId={member.id} />, {
      wrapper: createWrapper(client),
    });
    expect(
      (
        await screen.findByRole("link", { name: "Back to project" })
      ).getAttribute("href"),
    ).toBe("/projects/" + project.id);
    expect(screen.getAllByText(/TXT ·/).length).toBeGreaterThan(0);
    expect(screen.getByText("Ask is unavailable")).toBeTruthy();
  });
  it("renders unavailable states for invalid and foreign project paths without leaking metadata", async () => {
    const { client, fetcher } = setupClient(async () =>
      failure("NOT_FOUND", 404),
    );
    const view = render(<ProjectDetails projectId="invalid" />, {
      wrapper: createWrapper(client),
    });
    expect(screen.getByText("Project unavailable")).toBeTruthy();
    expect(fetcher).not.toHaveBeenCalled();
    view.rerender(<ProjectDetails projectId={project.id} />);
    await screen.findByRole("alert");
    expect(screen.queryByText(project.name)).toBeNull();
  });
  it("replacement cancel sends nothing and restores trigger focus", async () => {
    const { client, fetcher } = setupClient();
    render(<ReplaceDialog file={member} />, { wrapper: createWrapper(client) });
    const trigger = screen.getByRole("button", {
      name: "Replace " + member.name,
    });
    trigger.focus();
    fireEvent.click(trigger);
    expect(screen.getByText(/Old content is permanently removed/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("requires replacement confirmation, suppresses duplicates and presents ambiguous failure safely", async () => {
    const pending = deferred<Response>();
    const { client, fetcher } = setupClient(() => pending.promise);
    render(<ReplaceDialog file={member} />, { wrapper: createWrapper(client) });
    fireEvent.click(
      screen.getByRole("button", { name: "Replace " + member.name }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Replace permanently" }),
    );
    await screen.findByText(
      "Select a new document to replace the existing content.",
    );
    expect(screen.getByRole("checkbox").getAttribute("aria-invalid")).toBe(
      "true",
    );
    expect(fetcher).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("New PDF or TXT"), {
      target: { files: [new File(["new"], "new.txt")] },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(
      screen.getByRole("button", { name: "Replace permanently" }),
    );
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(1));
    fireEvent.click(
      screen.getByRole("button", { name: "Replacing document…" }),
    );
    expect(fetcher).toHaveBeenCalledTimes(1);
    await act(async () => pending.resolve(failure("FILE_CLEANUP_FAILED", 503)));
    expect(await screen.findByText(/Old content may be gone/)).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Replace permanently" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });
  it("shares Project Ask cards for unavailable members while only ready descriptors enter a request snapshot", async () => {
    const failed = {
      ...member,
      id: "777777777777777777777777",
      name: "Unavailable.txt",
      mimeType: "text/plain" as const,
      status: "failed" as const,
    };
    const { client, fetcher } = setupClient(async (_url, options) =>
      options?.method === "GET"
        ? json(memberPage([member, failed]))
        : stream(
            frame("citations", { citations: [] }) +
              frame("delta", { text: "wrong order" }),
          ),
    );
    render(
      <AskPanel
        project={{
          kind: "project",
          projectId: project.id,
          files: [member, failed],
        }}
      />,
      { wrapper: createWrapper(client) },
    );
    expect(
      within(
        screen.getByRole("list", { name: "Scope documents" }),
      ).getAllByRole("listitem"),
    ).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Unavailable.txt/ })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "Question?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask project" }));
    expect(await screen.findByText("Incomplete answer")).toBeTruthy();
    expect(screen.queryByText("Sources")).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("renders high source markers safely with inspectable S12 and no generated navigation", () => {
    render(
      <>
        <AnswerMarkdown
          text="Supported [S12] [remote](https://evil.invalid) ![bad](https://evil.invalid/a)"
          citations={[{ ...citation, sourceId: "S12" }]}
          sourcePrefix="project-source"
        />
        <details id="project-source-S12">
          <summary>Trusted source</summary>
        </details>
      </>,
    );
    expect(
      screen.getByRole("button", { name: "Inspect source S12" }),
    ).toBeTruthy();
    expect(document.querySelectorAll("a,img")).toHaveLength(0);
  });
  it.each([
    "/projects/" + project.id,
    "/projects/" + project.id + "/ask",
    "/files/" + file.id,
  ])("allows approved auth return %s", (path) =>
    expect(safeDestination(path)).toBe(path),
  );
  it.each([
    "//evil.invalid",
    "/projects/" + project.id + "?owner=x",
    "/projects/" + project.id + "/ask/",
    "/projects",
    "/projects/" + project.id + "/files",
    "/%2fprojects/" + project.id,
  ])("rejects unapproved return %s", (path) =>
    expect(safeDestination(path)).toBe("/"),
  );
});
