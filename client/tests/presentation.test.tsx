import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import HomePage from "@/app/page";
import SiteHeader from "@components/Layout/SiteHeader";
import ProjectDetails from "@components/Project/ProjectDetails";
import FileDetails from "@components/File/FileDetails";
import LoginForm from "@components/Auth/LoginForm";
import RegisterForm from "@components/Auth/RegisterForm";
import AskPanel from "@components/Ask/AskPanel";
import {
  citation,
  deferred,
  failure,
  file,
  frame,
  json,
  setupClient,
  stream,
  successFrames,
} from "./fixtures";
import { member, memberPage, project } from "./projectFixtures";
import { createWrapper } from "./wrapper";
import { fileKeys, projectKeys } from "@config/query.config";

const navigation = vi.hoisted(() => ({ replace: vi.fn(), pathname: "/" }));
vi.mock("next/navigation", () => ({
  useRouter: () => navigation,
  usePathname: () => navigation.pathname,
}));

// Optional, synthetic-only evidence from actual rendered components. Never contacts a service.
async function capture(name: string) {
  if (process.env.SCOPE_A05_OFFLINE_EVIDENCE !== "1") {
    return;
  }
  const directory = resolve(
    process.cwd(),
    process.env.SCOPE_A05_EVIDENCE_DIR ?? "../.stage01/a05-stage01",
    "markup",
  );
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, name + ".html"), document.body.innerHTML);
}

describe("A05 presentation boundaries", () => {
  it("composes one pair of workspace actions and preserves their dialogs and navigation", async () => {
    navigation.pathname = "/";
    const { client, fetcher } = setupClient(async (url) => {
      const target = new URL(String(url));
      return target.pathname.endsWith("/projects")
        ? json({ projects: [project], total: 1, limit: 5, offset: 0 })
        : json({ files: [file], total: 1, limit: 5, offset: 0 });
    });
    render(
      <>
        <SiteHeader />
        <HomePage />
      </>,
      { wrapper: createWrapper(client) },
    );
    await screen.findByRole("table", { name: "Documents" });
    const nav = screen.getByRole("navigation", {
      name: "Workspace navigation",
    });
    expect(screen.getByRole("img", { name: "Scope" }).getAttribute("src")).toBe(
      "/logo/logo.png",
    );
    expect(screen.getByRole("link", { name: "Scope" }).textContent).toBe("");
    expect(document.querySelector(".account-avatar")?.textContent).toBe("T");
    expect(screen.getByRole("button", { name: "Log out" }).textContent).toBe(
      "",
    );
    expect(
      within(nav)
        .getByRole("link", { name: "Workspace" })
        .getAttribute("aria-current"),
    ).toBe("page");
    expect(
      within(nav)
        .getByRole("link", { name: "Standalone files" })
        .getAttribute("href"),
    ).toBe("/#documents");
    expect(screen.getAllByRole("button", { name: /^Upload/ })).toHaveLength(1);
    expect(
      screen.getAllByRole("button", { name: /^Create Project/ }),
    ).toHaveLength(1);
    await capture("workspace");
    fireEvent.click(screen.getByRole("button", { name: /^Upload/ }));
    expect(screen.getByRole("dialog").textContent).toContain(
      "originals are not retained",
    );
    await capture("upload-dialog");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: /^Create Project/ }));
    expect(
      screen.getByRole("heading", { name: "Create project" }),
    ).toBeTruthy();
    await capture("project-dialog");
    expect(
      fetcher.mock.calls.every(
        ([, options]) => !options?.method || options.method === "GET",
      ),
    ).toBe(true);
    client.queryClient.clear();
  });

  it("keeps all 20 members and real project navigation in both project presentations", async () => {
    navigation.pathname = "/projects/" + project.id + "/ask";
    const files = Array.from({ length: 20 }, (_, index) => ({
      ...member,
      id: (index + 100).toString(16).padStart(24, "0"),
      name:
        index === 0
          ? "A very long document name ".repeat(8) + ".pdf"
          : "Policy " + (index + 1) + ".pdf",
      status: index % 4 === 0 ? ("failed" as const) : ("ready" as const),
    }));
    const { client } = setupClient(async (url) => {
      const path = new URL(String(url)).pathname;
      if (path.endsWith("/ask")) {
        return stream(
          frame("delta", {
            text: "## Project evidence\n\nThe policy explains the documented terms [S1].",
          }) +
            frame("citations", {
              citations: [
                { ...citation, fileId: files[1].id, fileName: files[1].name },
              ],
            }) +
            frame("done", { status: "answered" }),
        );
      }
      if (path.endsWith("/files")) {
        return json(memberPage(files));
      }
      if (path.endsWith("/projects")) {
        return json({ projects: [project], total: 1, limit: 5, offset: 0 });
      }
      return json(project);
    });
    const view = render(
      <>
        <SiteHeader />
        <main id="main-content" className="workspace">
          <ProjectDetails projectId={project.id} />
        </main>
      </>,
      { wrapper: createWrapper(client) },
    );
    await screen.findByRole("table", { name: "Project documents" });
    expect(
      within(
        screen.getByRole("table", { name: "Project documents" }),
      ).getAllByRole("row"),
    ).toHaveLength(21);
    expect(
      (screen.getByRole("button", { name: "Upload" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      screen.queryByRole("navigation", { name: "Document pages" }),
    ).toBeNull();
    await capture("project-members-20");
    view.rerender(
      <>
        <SiteHeader />
        <main id="main-content" className="workspace">
          <ProjectDetails projectId={project.id} ask />
        </main>
      </>,
    );
    await screen.findByRole("list", { name: "Scope documents" });
    expect(
      within(
        screen.getByRole("list", { name: "Scope documents" }),
      ).getAllByRole("listitem"),
    ).toHaveLength(20);
    const nav = screen.getByRole("navigation", {
      name: "Workspace navigation",
    });
    expect(
      within(nav)
        .getByRole("link", { name: "Projects" })
        .getAttribute("aria-current"),
    ).toBe("page");
    await capture("project-ask-20");
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "What do the project documents explain?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask project" }));
    await screen.findByText("Answered");
    await capture("project-ask-answered");
    client.queryClient.clear();
  });

  it("presents compact project identity and canonical member rows without extra reads", async () => {
    navigation.pathname = "/projects/" + project.id;
    const files = [
      { ...member, name: "Resume", mimeType: "application/pdf" as const },
      {
        ...member,
        id: "666666666666666666666666",
        name: "Experience",
        mimeType: "text/plain" as const,
        sizeBytes: 3120,
      },
    ];
    const { client, fetcher } = setupClient(async (url) =>
      new URL(String(url)).pathname.endsWith("/files")
        ? json(memberPage(files))
        : json(project),
    );
    const content = (ask = false) => (
      <>
        <SiteHeader />
        <main id="main-content" className="workspace">
          <ProjectDetails projectId={project.id} ask={ask} />
        </main>
      </>
    );
    const view = render(content(), { wrapper: createWrapper(client) });
    const table = await screen.findByRole("table", {
      name: "Project documents",
    });
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    expect(document.querySelector(".project-icon-filled")).toBeTruthy();
    expect(screen.getByText("2 / 20 files")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ask Project" }).textContent).toBe(
      "",
    );
    expect(screen.getByRole("button", { name: "Upload" }).textContent).toBe("");
    await capture("project-details-two");
    const reads = fetcher.mock.calls.length;
    view.rerender(content(true));
    await screen.findByRole("list", { name: "Scope documents" });
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(fetcher.mock.calls.length).toBe(reads);
    await capture("project-ask-two");
    view.rerender(content());
    await act(async () =>
      client.queryClient.setQueryData(
        projectKeys.members(0, project.id),
        memberPage([]),
      ),
    );
    await screen.findByText("No documents yet");
    expect(document.querySelector(".project-icon-filled")).toBeNull();
    expect(
      (
        screen.getByRole("button", {
          name: "Delete project " + project.name,
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(false);
    await capture("project-details-empty");
    client.queryClient.clear();
  });

  it("retains completed source disclosure and canonical file Ask identity", async () => {
    navigation.pathname = "/files/" + file.id;
    const markdown =
      "Supported café [S1].\n\n| Document | Evidence |\n| --- | --- |\n| Handbook | " +
      "LongContent".repeat(50) +
      " |\n\n```text\n" +
      "long_code_".repeat(60) +
      "\n```\n\n" +
      Array.from(
        { length: 12 },
        (_, index) =>
          `### Policy section ${index + 1}\n\n**Document guidance:** The handbook describes the policy and its supporting evidence. Review the source excerpt for the documented terms [S1].`,
      ).join("\n\n");
    const { client } = setupClient(async (url) => {
      if (String(url).endsWith("/projects?limit=5&offset=0")) {
        return json({ projects: [project], total: 1, limit: 5, offset: 0 });
      }
      return String(url).endsWith("/ask")
        ? stream(
            frame("delta", { text: markdown }) +
              frame("citations", { citations: [citation] }) +
              frame("done", { status: "answered" }),
          )
        : json(file);
    });
    render(
      <>
        <SiteHeader />
        <main id="main-content" className="workspace">
          <FileDetails fileId={file.id} />
        </main>
      </>,
      { wrapper: createWrapper(client) },
    );
    await screen.findByRole("button", { name: "Ask document" });
    expect(screen.getByPlaceholderText("Ask Anything")).toBeTruthy();
    for (const action of ["Edit ", "Replace ", "Delete "]) {
      expect(
        screen.getByRole("button", { name: action + file.name }).textContent,
      ).toBe("");
    }
    expect(document.querySelector(".composer-symbol")).toBeNull();
    expect(screen.queryByRole("list", { name: "Scope documents" })).toBeNull();
    expect(screen.getAllByText(file.name)).toHaveLength(1);
    expect(
      document.querySelector(".file-header-controls > .file-status"),
    ).toBeTruthy();
    expect(document.querySelector("#question-help")?.textContent).toBe(
      "Independent Questions · 2000 Characters · Ctrl + Enter Send. Source Excerpts",
    );
    await capture("file-ready");
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "What does the handbook say?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask document" }));
    await screen.findByText("Answered");
    expect(document.querySelector(".user-avatar")?.textContent).toBe("T");
    expect(
      document.querySelector(".assistant-avatar img")?.getAttribute("src"),
    ).toBe("/logo/logo.png");
    expect(
      screen
        .getByRole("region", { name: "Question exchanges" })
        .getAttribute("tabindex"),
    ).toBeNull();
    const marker = screen.getAllByRole("button", {
      name: "Inspect source S1",
    })[0];
    const source = screen.getByText(citation.excerpt).closest("details");
    const scroll = vi.fn();
    if (!source) {
      throw Error("Missing trusted source");
    }
    source.scrollIntoView = scroll; // jsdom has no layout/scroll API.
    fireEvent.click(marker);
    expect(source?.open).toBe(true);
    expect(scroll).toHaveBeenCalledWith({ block: "nearest" });
    expect(document.activeElement).toBe(source.querySelector("summary"));
    expect(source?.textContent).toContain("Physical PDF pages 1–2");
    await capture("file-long-content");
    fireEvent.click(
      screen.getByRole("button", { name: "Replace " + file.name }),
    );
    expect(screen.getByRole("dialog").textContent).toContain(
      "permanently removed",
    );
    await capture("replace-dialog");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(
      screen.getByRole("button", { name: "Delete " + file.name }),
    );
    await capture("delete-dialog");
    client.queryClient.clear();
  });

  it("follows page scrolling only near the bottom and removes its page listener on unmount", async () => {
    const { client } = setupClient(async () => stream(successFrames()));
    const view = render(<AskPanel file={file} />, {
      wrapper: createWrapper(client),
    });
    const end = document.querySelector(".ask-end") as HTMLDivElement;
    const scroll = vi.fn();
    end.scrollIntoView = scroll;
    const height = vi
      .spyOn(document.documentElement, "scrollHeight", "get")
      .mockReturnValue(3000);
    fireEvent.scroll(window);
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "First independent question" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask document" }));
    await screen.findByText("Answered");
    expect(scroll).not.toHaveBeenCalled();
    height.mockReturnValue(window.innerHeight);
    fireEvent.scroll(window);
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "Second independent question" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask document" }));
    await waitFor(() =>
      expect(screen.getAllByText("Answered")).toHaveLength(2),
    );
    expect(scroll).toHaveBeenCalledWith({ block: "nearest" });
    const remove = vi.spyOn(window, "removeEventListener");
    view.unmount();
    expect(remove.mock.calls.some(([type]) => type === "scroll")).toBe(true);
    height.mockRestore();
    remove.mockRestore();
    client.queryClient.clear();
  });

  it("keeps Stop reachable during a pending question and never trusts partial output", async () => {
    navigation.pathname = "/files/" + file.id;
    const pending = deferred<Response>();
    const { client } = setupClient((url) => {
      if (String(url).endsWith("/ask")) {
        return pending.promise;
      }
      if (String(url).includes("/projects?")) {
        return Promise.resolve(
          json({ projects: [project], total: 1, limit: 5, offset: 0 }),
        );
      }
      return Promise.resolve(json(file));
    });
    render(
      <>
        <SiteHeader />
        <main id="main-content" className="workspace">
          <FileDetails fileId={file.id} />
        </main>
      </>,
      { wrapper: createWrapper(client) },
    );
    await screen.findByRole("button", { name: "Ask document" });
    fireEvent.change(screen.getByLabelText("Your question"), {
      target: { value: "What is supported?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask document" }));
    await screen.findByRole("button", { name: "Stop" });
    expect(
      (
        screen.getByRole("button", {
          name: "Ask document",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    await capture("file-pending");
    pending.resolve(
      stream(frame("delta", { text: "Unfinished provisional answer" })),
    );
    await screen.findByText("Incomplete answer");
    expect(screen.queryByText("Sources")).toBeNull();
    await capture("file-incomplete");
    client.queryClient.clear();
  });

  it("keeps loading, empty and independently failed workspace sections truthful", async () => {
    const projects = deferred<Response>();
    const files = deferred<Response>();
    const { client } = setupClient((url) =>
      String(url).includes("/projects") ? projects.promise : files.promise,
    );
    render(
      <>
        <SiteHeader />
        <HomePage />
      </>,
      { wrapper: createWrapper(client) },
    );
    expect(screen.getByText("Loading documents…")).toBeTruthy();
    await capture("workspace-loading");
    projects.resolve(json({ projects: [], total: 0, limit: 5, offset: 0 }));
    files.resolve(failure("SERVICE_UNAVAILABLE", 503));
    await screen.findByRole("heading", { name: "No projects yet", level: 3 });
    await screen.findByRole("alert");
    expect(
      screen.queryByRole("heading", { name: "No documents yet" }),
    ).toBeNull();
    await capture("workspace-empty-error");
    act(() => {
      client.queryClient.setQueryData(fileKeys.list(0, 5, 0), {
        files: [],
        total: 0,
        limit: 5,
        offset: 0,
      });
    });
    await screen.findByRole("heading", { name: "No documents yet", level: 3 });
    expect(screen.queryByRole("table", { name: "Documents" })).toBeNull();
    expect(screen.getAllByRole("button", { name: /^Upload/ })).toHaveLength(1);
    expect(
      screen.getAllByRole("button", { name: /^Create Project/ }),
    ).toHaveLength(1);
    await capture("workspace-empty");
    client.queryClient.clear();
  });

  it("preserves mounted logout failure feedback and accessible auth validation", async () => {
    const { client } = setupClient(async () =>
      failure("SERVICE_UNAVAILABLE", 503),
    );
    const view = render(
      <>
        <SiteHeader />
        <main id="main-content" className="workspace" />
      </>,
      { wrapper: createWrapper(client) },
    );
    fireEvent.click(screen.getByRole("button", { name: "Log out" }));
    await screen.findByRole("alert");
    expect(screen.getByRole("alert").textContent).toContain(
      "Server logout could not be confirmed",
    );
    expect(
      screen.queryByRole("navigation", { name: "Workspace navigation" }),
    ).toBeNull();
    await capture("logout-error");
    view.rerender(
      <>
        <SiteHeader />
        <main id="main-content" className="workspace">
          <LoginForm />
        </main>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() =>
      expect(screen.getByLabelText("Email").getAttribute("aria-invalid")).toBe(
        "true",
      ),
    );
    await capture("login-validation");
    view.rerender(
      <>
        <SiteHeader />
        <main id="main-content" className="workspace">
          <RegisterForm />
        </main>
      </>,
    );
    await capture("register");
    client.queryClient.clear();
  });
  it("captures populated reference compositions without external services", async () => {
    const names = [
      "Employee_Handbook.pdf",
      "Leave_Policy.pdf",
      "Benefits_Guide.txt",
      "Travel_Reimbursement_Policy.pdf",
      "Code_of_Conduct.pdf",
    ];
    const documents = names.map((name, index) => ({
      ...member,
      id: (index + 200).toString(16).padStart(24, "0"),
      name,
      description: "Travel reimbursement and expense policy",
      mimeType:
        index === 2 ? ("text/plain" as const) : ("application/pdf" as const),
      sizeBytes: index === 2 ? 57344 : 1800000 + index * 300000,
    }));
    const collection = {
      ...project,
      name: "Company Policies",
      description: "HR, compliance, and operational policies.",
    };
    const collections = [
      collection,
      ...[
        "Product Launch",
        "Clinical Research",
        "Financial Reports",
        "Regulatory Submissions",
      ].map((name, index) => ({
        ...project,
        id: (index + 300).toString(16).padStart(24, "0"),
        name,
        description: [
          "Go-to-market docs, research, and plans.",
          "Study protocols, reports, and results.",
          "Quarterly and annual financial documents.",
          "FDA submissions, correspondence, and filings.",
        ][index],
      })),
    ];
    const excerpts = [
      "Employees are entitled to 20 days of paid annual leave per calendar year, pro-rated for part-time employees.",
      "Unused annual leave expires at the end of the following calendar year. A maximum of 5 days may be carried over.",
      "The company reimburses reasonable business travel expenses, including airfare, meals, ground transportation, and lodging.",
      "Employees are expected to use company benefits responsibly and in accordance with the highest standards of honesty and professionalism.",
    ];
    const projectText =
      "Based on the Company Policies, here is a consolidated summary of your questions:\n\n### Annual Leave Entitlement\n- Employees receive **20 days of paid annual leave per calendar year** (pro-rated for part-time employees) [S1].\n- Leave can be taken in full or half days, subject to manager approval [S1].\n\n### Leave Expiry\n- Unused annual leave **expires at the end of the following calendar year** [S2].\n- A maximum of **5 days** may be carried over into the next year [S2].\n\n### Reimbursable Travel Expenses\nThe company reimburses reasonable, business-related travel expenses, including:\n- Airfare (economy class), train, or bus travel\n- Meals within the per-diem limits in the policy\n- Ground transportation and lodging [S3].\n\n### Related Conduct Expectations\nEmployees are expected to use benefits responsibly, in line with standards of honesty and professionalism [S4].";
    const fileText =
      "For domestic travel, the policy reimburses the following expenses:\n\n- **Airfare:** Economy class (or the lowest reasonable fare) for business travel [S1].\n- **Hotel:** Standard hotel accommodations at approved per-night rates, including taxes and mandatory fees [S1].\n- **Meals:** Reasonable meal expenses within the per diem limits specified in the policy [S2].\n- **Local transport:** Ground transportation such as taxis, rideshare, or public transit for business purposes [S2].\n\nExpenses must be business-related, reasonable, and supported by receipts in accordance with the policy.";
    for (const route of [
      "workspace",
      "project-members",
      "file-answer",
      "project-ask",
    ]) {
      const target = {
        ...documents[3],
        projectId: route === "file-answer" ? null : project.id,
      };
      navigation.pathname =
        route === "workspace"
          ? "/"
          : route === "file-answer"
            ? "/files/" + target.id
            : "/projects/" +
              project.id +
              (route === "project-ask" ? "/ask" : "");
      const citations =
        route === "file-answer"
          ? [1, 2].map((number, index) => ({
              ...citation,
              sourceId: "S" + number,
              chunkId:
                "bb120537-9987-41ef-9b9e-" +
                String(index + 1).padStart(12, "0"),
              fileId: target.id,
              fileName: target.name,
              revisionId: target.revisionId,
              pageStart: index === 0 ? 2 : 4,
              pageEnd: index === 0 ? 2 : 4,
              excerpt:
                index === 0
                  ? excerpts[2]
                  : "Meal expenses are reimbursable up to the per diem amounts in the policy. Reasonable local transportation costs for business purposes are reimbursed.",
            }))
          : [documents[1], documents[2], documents[3], documents[4]].map(
              (document, index) => ({
                ...citation,
                chunkId:
                  "bb120537-9987-41ef-9b9e-" +
                  String(index + 1).padStart(12, "0"),
                sourceId: "S" + (index + 1),
                fileId: document.id,
                fileName: document.name,
                revisionId: document.revisionId,
                pageStart:
                  document.mimeType === "text/plain" ? null : index + 1,
                pageEnd: document.mimeType === "text/plain" ? null : index + 1,
                excerpt: excerpts[index],
              }),
            );
      const { client, fetcher } = setupClient(async (url) => {
        const path = new URL(String(url)).pathname;
        if (path.endsWith("/ask"))
          return stream(
            frame("delta", {
              text: route === "file-answer" ? fileText : projectText,
            }) +
              frame("citations", { citations }) +
              frame("done", { status: "answered" }),
          );
        if (path.endsWith("/projects"))
          return json({ projects: collections, total: 5, limit: 5, offset: 0 });
        if (path.endsWith("/projects/" + project.id + "/files"))
          return json(memberPage(documents));
        if (path.endsWith("/files"))
          return json({
            files: documents.map((document) => ({
              ...document,
              projectId: null,
            })),
            total: 5,
            limit: 5,
            offset: 0,
          });
        if (path.endsWith("/projects/" + project.id)) return json(collection);
        return json(target);
      });
      const view = render(
        <>
          <SiteHeader />
          {route === "workspace" ? (
            <HomePage />
          ) : (
            <main id="main-content" className="workspace">
              {route === "file-answer" ? (
                <FileDetails fileId={target.id} />
              ) : (
                <ProjectDetails
                  projectId={project.id}
                  ask={route === "project-ask"}
                />
              )}
            </main>
          )}
        </>,
        { wrapper: createWrapper(client) },
      );
      if (route === "workspace" || route === "project-members")
        await screen.findByRole("table", {
          name: route === "workspace" ? "Documents" : "Project documents",
        });
      else {
        const submit = await screen.findByRole("button", {
          name: route === "file-answer" ? "Ask document" : "Ask project",
        });
        fireEvent.change(screen.getByLabelText("Your question"), {
          target: {
            value:
              route === "file-answer"
                ? "What expenses are reimbursable for domestic travel?"
                : "How much annual leave do employees receive, when does unused leave expire, and what travel expenses are reimbursable?",
          },
        });
        fireEvent.click(submit);
        await screen.findByText("Answered");
        expect(
          screen.getAllByRole("button", { name: /^Inspect source/ }).length,
        ).toBeGreaterThan(0);
        expect(
          fetcher.mock.calls.filter(([url]) => String(url).endsWith("/ask")),
        ).toHaveLength(1);
      }
      await capture(route);
      view.unmount();
      client.queryClient.clear();
    }
  });
});
