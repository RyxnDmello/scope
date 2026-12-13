import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { connect } from "node:net";

import { test, expect, type Page } from "@playwright/test";

test.skip(
  process.env.SCOPE_PLAN02_A04_LIVE !== "approved",
  "Explicit A04 runtime approval required",
);
test.describe.configure({ mode: "serial", retries: 0 });

const require = createRequire(resolve("package.json"));
const api = "http://localhost:8080/api";
const control = async <T = unknown>(
  operation: string,
  data?: unknown,
): Promise<T> => {
  const path = process.env.SCOPE_PLAN02_A04_CAMPAIGN ?? "";
  expect(path).toMatch(/^\.stage01\/plan02-a04-stage02-[a-z0-9-]+\.json$/);
  const { pipe, token } = JSON.parse(
    await readFile(
      resolve("..", path.replace(/\.json$/, ".private.json")),
      "utf8",
    ),
  );
  return new Promise<T>((done, reject) => {
    const socket = connect(pipe);
    let received = "";
    socket.setTimeout(360000, () =>
      socket.destroy(Error("Campaign bridge timeout")),
    );
    socket.on("error", reject);
    socket.on("connect", () =>
      socket.write(JSON.stringify({ token, op: operation, data }) + "\n"),
    );
    socket.on("data", (chunk) => {
      received += chunk;
    });
    socket.on("end", () => {
      try {
        const response = JSON.parse(received);
        if (response.error) reject(Error(response.error));
        else done(response.value);
      } catch (error) {
        reject(error);
      }
    });
  });
};
interface User {
  name: string;
  email: string;
  password: string;
}
interface FileResult {
  id: string;
  revisionId: string;
  projectId: string | null;
  name: string;
  mimeType: string;
  status: string;
  sizeBytes: number;
  description: string;
  createdAt: string;
}
interface Fixture {
  key: string;
  format: string;
  scope: string;
  replaces?: string;
  lines?: readonly string[];
}
interface SemanticCase {
  id: string;
  scope: string;
  question: string;
  required?: string[];
  excluded?: string[];
  supports?: string[];
  abstain?: boolean;
}
interface Event {
  type: string;
  case?: string;
  [key: string]: unknown;
}
interface Campaign {
  approval: unknown;
  observersReady: boolean;
  runId: string;
  users: User[];
  checks: {
    id: string;
    files?: Record<string, FileResult>;
    projects?: Record<string, { id: string; name: string }>;
  }[];
}
const settings = async (): Promise<Campaign> => {
  const path = process.env.SCOPE_PLAN02_A04_CAMPAIGN ?? "";
  expect(path).toMatch(/^\.stage01\/plan02-a04-stage02-[a-z0-9-]+\.json$/);
  const state = JSON.parse(await readFile(resolve("..", path), "utf8"));
  const secrets = JSON.parse(
    await readFile(
      resolve("..", path.replace(/\.json$/, ".private.json")),
      "utf8",
    ),
  );
  expect(state.approval.stage).toBe("plan02-a04-stage02");
  expect(state.approval.authorized).toBe(true);
  expect(state.observersReady).toBe(true);
  return { ...state, users: secrets.users };
};
const corpus = () =>
  require("../server/scripts/acceptancePlan02A04Fixtures.mjs") as {
    definitions: Fixture[];
    materialize(fixture: Fixture): Buffer;
    semanticCases: SemanticCase[];
  };
const authorization = new WeakMap<Page, string>();
test.beforeEach(async ({ page, browser }) => {
  test.setTimeout(90 * 60 * 1000);
  if (process.env.SCOPE_PLAN02_A04_LIVE === "approved")
    await control("record", { id: "BROWSER", version: browser.version() });
  page.on("request", (request) => {
    if (request.url().startsWith(api) && request.headers().authorization)
      authorization.set(page, request.headers().authorization);
  });
});
const configure = (
  caseId: string,
  live = false,
  extra: Record<string, unknown> = {},
) =>
  control("configure", {
    case: caseId,
    live,
    upload: caseId.startsWith("INGEST-") || caseId === "B09",
    ...extra,
  });
const register = async (page: Page, user: User) => {
  await page.goto("/register");
  await page.getByLabel("Name", { exact: true }).fill(user.name);
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  const response = page.waitForResponse(
    (value) => value.url() === api + "/auth/register",
  );
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  expect((await response).status()).toBe(201);
  await expect(
    page.getByRole("heading", { name: "Your workspace", exact: true }),
  ).toBeVisible();
};
const login = async (page: Page, user: User) => {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Your workspace", exact: true }),
  ).toBeVisible();
};
const logout = async (page: Page) => {
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
};
const authorized = async (
  page: Page,
  path: string,
  method = "GET",
  data?: unknown,
) => {
  await expect.poll(() => authorization.get(page)).toBeTruthy();
  return page.request.fetch(api + path, {
    method,
    headers: {
      Authorization: authorization.get(page)!,
      Origin: "http://localhost:3000",
    },
    ...(data === undefined ? {} : { data }),
  });
};
const upload = async (
  page: Page,
  fixture: Fixture,
  projectId?: string,
): Promise<FileResult> => {
  await page.goto(projectId ? "/projects/" + projectId : "/");
  await page.getByRole("button", { name: "Upload", exact: true }).click();
  await page.getByLabel("Document", { exact: true }).setInputFiles({
    name: fixture.key + "." + fixture.format,
    mimeType: fixture.format === "pdf" ? "application/pdf" : "text/plain",
    buffer: corpus().materialize(fixture),
  });
  const response = page.waitForResponse(
    (value) =>
      value.request().method() === "POST" &&
      value.url() ===
        api + (projectId ? "/projects/" + projectId + "/files" : "/files"),
    { timeout: 330000 },
  );
  await page
    .getByRole("button", { name: "Upload document", exact: true })
    .click();
  const result = await response;
  expect(result.status()).toBe(201);
  const file = (await result.json()) as FileResult;
  expect(file.projectId).toBe(projectId ?? null);
  expect(file.status).toBe("ready");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await control("record", {
    id: "FILE-" + fixture.key.toUpperCase(),
    file,
    fixture: fixture.key,
  });
  return file;
};
const createProject = async (page: Page, name: string) => {
  await page.goto("/");
  await page.getByRole("button", { name: "New project", exact: true }).click();
  await page.getByLabel("Project name").fill(name);
  const response = page.waitForResponse(
    (value) =>
      value.url() === api + "/projects" && value.request().method() === "POST",
  );
  await page
    .getByRole("button", { name: "Create project", exact: true })
    .click();
  const result = await response;
  expect(result.status()).toBe(201);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  return (await result.json()) as { id: string; name: string };
};
const submitQuestion = async (page: Page, route: string, question: string) => {
  await page.goto(route);
  await page.getByLabel("Your question").fill(question);
  const response = page.waitForResponse(
    (value) =>
      value.url().endsWith("/ask") && value.request().method() === "POST",
    { timeout: 180000 },
  );
  await page
    .getByRole("button", {
      name: route.startsWith("/projects/") ? "Ask project" : "Ask document",
      exact: true,
    })
    .click();
  return response;
};
const ask = async (page: Page, route: string, semantic: SemanticCase) => {
  await configure(semantic.id, true);
  const requests: {
    url: string;
    method: string;
    body: string | null;
    at: number;
  }[] = [];
  const observe = (request: import("@playwright/test").Request) => {
    if (request.url().startsWith(api))
      requests.push({
        url: request.url(),
        method: request.method(),
        body: request.postData(),
        at: Date.now(),
      });
  };
  page.on("request", observe);
  const started = Date.now();
  try {
    const response = await submitQuestion(page, route, semantic.question);
    expect(response.status()).toBe(200);
    await expect(
      page.getByText(semantic.abstain ? "Insufficient evidence" : "Answered", {
        exact: true,
      }),
    ).toBeVisible({ timeout: 180000 });
    expect(await response.finished()).toBeNull();
    const raw = await response.text();
    const exchange = page.getByRole("article").last();
    const text = await exchange.innerText();
    for (const fact of semantic.required ?? []) expect(text).toContain(fact);
    for (const fact of semantic.excluded ?? [])
      expect(text).not.toContain(fact);
    if (semantic.abstain)
      await expect(exchange.getByText("Sources", { exact: true })).toHaveCount(
        0,
      );
    else
      await expect(
        exchange.getByText("Sources", { exact: true }),
      ).toBeVisible();
    const post = requests.findIndex(
      (request) => request.method === "POST" && request.url.endsWith("/ask"),
    );
    expect(JSON.parse(requests[post].body!)).toEqual({
      question: semantic.question,
    });
    if (route.startsWith("/projects/")) {
      expect(
        requests
          .slice(0, post)
          .some(
            (request) =>
              request.method === "GET" &&
              request.url.includes("/files?limit=20&offset=0"),
          ),
      ).toBe(true);
    }
    const events = await control<Event[]>("events", { case: semantic.id });
    expect(
      events.filter(
        (entry) => entry.type === "dispatch" && entry.kind === "generation",
      ),
    ).toHaveLength(1);
    await control("semantic", {
      id: semantic.id,
      status: "TECHNICAL-PASS",
      review: "PENDING independent source-entailment review",
      expected: semantic,
      raw,
      rendered: text,
      requests,
      started,
      submittedAt: requests[post].at,
      firstDeltaMs:
        Date.parse(
          String(
            events.find(
              (event) =>
                event.type === "nativeSseFrame" &&
                String(event.frame).startsWith("event: delta"),
            )?.time,
          ),
        ) - requests[post].at,
      completeMs: Date.now() - requests[post].at,
    });
  } catch (error) {
    await control("semantic", {
      id: semantic.id,
      status: "FAIL",
      reason: String(error),
      started,
    });
    throw error;
  } finally {
    page.off("request", observe);
  }
};
const replace = async (page: Page, previous: FileResult, fixture: Fixture) => {
  await page.goto("/files/" + previous.id);
  await page
    .getByRole("button", { name: "Replace " + previous.name, exact: true })
    .click();
  await page.getByLabel("New PDF or TXT").setInputFiles({
    name: fixture.key + "." + fixture.format,
    mimeType: fixture.format === "pdf" ? "application/pdf" : "text/plain",
    buffer: corpus().materialize(fixture),
  });
  await page.getByRole("checkbox").check();
  const response = page.waitForResponse(
    (value) =>
      value.url() === api + "/files/" + previous.id + "/replace" &&
      value.request().method() === "PATCH",
    { timeout: 330000 },
  );
  await page
    .getByRole("button", { name: "Replace permanently", exact: true })
    .click();
  const result = await response;
  expect(result.status()).toBe(200);
  const current = (await result.json()) as FileResult;
  for (const field of [
    "id",
    "projectId",
    "name",
    "description",
    "createdAt",
  ] as const)
    expect(current[field]).toBe(previous[field]);
  expect(current.revisionId).not.toBe(previous.revisionId);
  expect(current.mimeType).toBe(
    fixture.format === "pdf" ? "application/pdf" : "text/plain",
  );
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await control("record", {
    id: "FILE-" + fixture.key.toUpperCase(),
    file: current,
    fixture: fixture.key,
  });
  return current;
};
const removeFile = async (page: Page, file: FileResult) => {
  await page.goto("/files/" + file.id);
  await page
    .getByRole("button", { name: "Delete " + file.name, exact: true })
    .click();
  const response = page.waitForResponse(
    (value) =>
      value.url() === api + "/files/" + file.id &&
      value.request().method() === "DELETE",
  );
  await page
    .getByRole("button", { name: "Delete permanently", exact: true })
    .click();
  expect((await response).status()).toBe(204);
};
const removeProject = async (
  page: Page,
  project: { id: string; name: string },
) => {
  await page.goto("/projects/" + project.id);
  await page
    .getByRole("button", {
      name: "Delete project " + project.name,
      exact: true,
    })
    .click();
  const response = page.waitForResponse(
    (value) =>
      value.url() === api + "/projects/" + project.id &&
      value.request().method() === "DELETE",
  );
  await page
    .getByRole("button", { name: "Delete project", exact: true })
    .click();
  expect((await response).status()).toBe(204);
  await expect(
    page.getByRole("heading", { name: "Your workspace", exact: true }),
  ).toBeVisible();
};
const style = async (page: Page) => {
  const observations = [];
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    observations.push(
      await page.evaluate(async () => {
        await document.fonts.ready;
        const family = getComputedStyle(document.body).fontFamily;
        const primary = family.split(",")[0];
        const weights = await Promise.all(
          [400, 500, 600, 700].map(
            async (weight) =>
              (await document.fonts.load(weight + " 16px " + primary)).length >
              0,
          ),
        );
        return {
          width: innerWidth,
          scheme: getComputedStyle(document.documentElement).colorScheme,
          family,
          weights,
          overflow: document.documentElement.scrollWidth > innerWidth,
          typography: [
            ...document.querySelectorAll(
              "input,button,textarea,code,[role=dialog]",
            ),
          ].map((element) => getComputedStyle(element).fontFamily),
          background: getComputedStyle(document.body).backgroundColor,
        };
      }),
    );
  }
  for (const row of observations) {
    expect(row.scheme).toBe("dark");
    expect(row.family.toLowerCase()).toContain("poppins");
    expect(row.weights.every(Boolean)).toBe(true);
    expect(row.overflow).toBe(false);
    expect(
      row.typography.every((family) =>
        family.toLowerCase().includes("poppins"),
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  return observations;
};

test("controls: B01/B03/B04/B09–B14/B16 zero-paid browser and native boundaries", async ({
  page,
}) => {
  const campaign = await settings();
  await configure("B01");
  await page.goto("/projects/000000000000000000000001/ask");
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
  const authStyle = await style(page);
  await page
    .getByLabel("Email", { exact: true })
    .fill("missing-" + campaign.runId + "@example.test");
  await page
    .getByLabel("Password", { exact: true })
    .fill("A04 invalid login password!");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await register(page, campaign.users[2]);
  await page.getByRole("button", { name: "New project", exact: true }).click();
  await expect(page.getByLabel("Project name")).toBeFocused();
  await style(page);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "New project", exact: true }),
  ).toBeFocused();
  const projects = [];
  for (let index = 0; index < 6; index++)
    projects.push(await createProject(page, "A04 duplicate " + campaign.runId));
  expect(new Set(projects.map((project) => project.id)).size).toBe(6);
  await page.goto("/projects/" + projects[0].id);
  await page
    .getByRole("button", { name: "Edit " + projects[0].name, exact: true })
    .click();
  await page.getByLabel("Project name").fill("A04 edited " + campaign.runId);
  await page
    .getByLabel("Description", { exact: true })
    .fill("Synthetic project description");
  await page.getByRole("button", { name: "Save project", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "A04 edited " + campaign.runId }),
  ).toBeVisible();
  projects[0].name = "A04 edited " + campaign.runId;
  const seeded = await control<{ id: string; name: string }>("seedCapacity", {
    email: campaign.users[2].email,
  });
  await page.goto("/");
  const projectNav = page.getByRole("navigation", { name: "Project pages" });
  const fileNav = page.getByRole("navigation", { name: "Document pages" });
  await projectNav.getByRole("button", { name: "Next", exact: true }).click();
  await expect(projectNav).toContainText("6–");
  await expect(fileNav).toContainText("1–5");
  await fileNav.getByRole("button", { name: "Next", exact: true }).click();
  await expect(fileNav).toContainText("6–");
  await expect(projectNav).toContainText("6–");
  await page.goto("/projects/" + seeded.id);
  await expect(
    page.getByRole("list", { name: "Project documents" }).getByRole("listitem"),
  ).toHaveCount(20);
  await expect(
    page.getByRole("button", { name: "Upload", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", {
      name: "Delete project " + seeded.name,
      exact: true,
    }),
  ).toBeDisabled();
  expect(
    (await authorized(page, "/projects/" + seeded.id, "DELETE")).status(),
  ).toBe(409);
  const capResponse = await page.request.post(
    api + "/projects/" + seeded.id + "/files",
    {
      headers: {
        Authorization: authorization.get(page)!,
        Origin: "http://localhost:3000",
      },
      multipart: {
        file: {
          name: "over-capacity.txt",
          mimeType: "text/plain",
          buffer: Buffer.from("Controlled capacity."),
        },
      },
    },
  );
  expect(capResponse.status()).toBe(409);
  await control("clearSeeds");
  await configure("B09");
  const file = await upload(
    page,
    {
      key: "controlled-document",
      scope: "CONTROL",
      format: "txt",
      lines: ["Controlled source fact."],
    },
    projects[0].id,
  );
  await page.goto("/files/" + file.id);
  await page
    .getByRole("button", { name: "Edit " + file.name, exact: true })
    .click();
  await page
    .getByLabel("Name", { exact: true })
    .fill("A04 controlled edited.txt");
  await page
    .getByLabel("Description", { exact: true })
    .fill("Controlled metadata description");
  const editedResponse = page.waitForResponse(
    (value) =>
      value.url() === api + "/files/" + file.id &&
      value.request().method() === "PATCH",
  );
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  const edited = (await (await editedResponse).json()) as FileResult;
  expect(edited.revisionId).toBe(file.revisionId);
  Object.assign(file, edited);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Replace " + file.name, exact: true })
    .click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  expect((await authorized(page, "/files/" + file.id)).status()).toBe(200);
  const invalid = await page.request.patch(
    api + "/files/" + file.id + "/replace",
    {
      headers: {
        Authorization: authorization.get(page)!,
        Origin: "http://localhost:3000",
      },
      multipart: {
        file: {
          name: "invalid.bin",
          mimeType: "application/octet-stream",
          buffer: Buffer.from("invalid"),
        },
      },
    },
  );
  expect([400, 415, 422]).toContain(invalid.status());
  const corrupt = await page.request.patch(
    api + "/files/" + file.id + "/replace",
    {
      headers: {
        Authorization: authorization.get(page)!,
        Origin: "http://localhost:3000",
      },
      multipart: {
        file: {
          name: "corrupt.pdf",
          mimeType: "application/pdf",
          buffer: Buffer.from("%PDF-1.7\ninvalid document\n%%EOF"),
        },
      },
    },
  );
  expect(corrupt.status()).not.toBe(200);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Ask is unavailable" }),
  ).toBeVisible();
  const failed = (await (
    await authorized(page, "/files/" + file.id)
  ).json()) as FileResult;
  expect(failed.status).toBe("failed");
  const recovered = await replace(page, failed, {
    key: "controlled-retry",
    scope: "CONTROL",
    format: "txt",
    lines: ["Controlled source fact."],
  });
  let replacementCount = 0;
  await page.route(api + "/files/" + file.id + "/replace", async (route) => {
    replacementCount++;
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    await route.abort("failed");
  });
  await page.goto("/files/" + recovered.id);
  await page
    .getByRole("button", { name: "Replace " + recovered.name, exact: true })
    .click();
  await page.getByLabel("New PDF or TXT").setInputFiles({
    name: "settled.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Controlled source fact."),
  });
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Replace permanently", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.unroute(api + "/files/" + file.id + "/replace");
  await page
    .getByRole("button", { name: "Refresh metadata", exact: true })
    .click();
  await expect(page.getByLabel("Your question")).toBeEnabled();
  expect(replacementCount).toBe(1);
  const ready = (await (
    await authorized(page, "/files/" + file.id)
  ).json()) as FileResult;
  expect(ready.revisionId).not.toBe(recovered.revisionId);
  for (const action of ["cancel", "navigate", "logout"] as const) {
    const id = "B10-" + action.toUpperCase();
    await configure(id, false, {
      barrier: "generationEnd",
      text: "Controlled source fact. [S1]",
    });
    const response = await submitQuestion(
      page,
      "/files/" + ready.id,
      "What is the controlled fact?",
    );
    expect(response.status()).toBe(200);
    await expect
      .poll(async () =>
        (await control<Event[]>("events", { case: id })).some(
          (event) => event.type === "barrier",
        ),
      )
      .toBe(true);
    if (action === "cancel") {
      await page.getByRole("button", { name: /Stop/ }).click();
      await expect(
        page.getByText("Canceled — incomplete", { exact: true }),
      ).toBeVisible();
    } else if (action === "navigate") await page.goto("/");
    else await logout(page);
    await control("release");
    await expect(
      page.getByRole("article").getByText("Sources", { exact: true }),
    ).toHaveCount(0);
    if (action === "logout") await login(page, campaign.users[2]);
  }

  await configure("B10-REVISION", false, {
    barrier: "generationEnd",
    text: "Controlled source fact. [S1]",
  });
  await submitQuestion(
    page,
    "/projects/" + projects[0].id + "/ask",
    "Controlled captured revision",
  );
  await expect
    .poll(async () =>
      (await control<Event[]>("events", { case: "B10-REVISION" })).some(
        (event) => event.type === "barrier",
      ),
    )
    .toBe(true);
  const memberUrl = api + "/projects/" + projects[0].id + "/files?*";
  await page.route(memberUrl, async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.files = body.files.map((item: FileResult) => ({
      ...item,
      revisionId: "000000000000000000000099",
    }));
    await route.fulfill({ response, json: body });
  });
  await page
    .getByRole("button", { name: "Refresh metadata", exact: true })
    .click();
  await expect(
    page.getByRole("article").getByText("Sources", { exact: true }),
  ).toHaveCount(0);
  await control("release");
  await page.unroute(memberUrl);

  await configure("B10-NONEXPANSION");
  const extra = {
    ...ready,
    id: "000000000000000000000098",
    revisionId: "000000000000000000000097",
    name: "New controlled member.txt",
  };
  let releaseStream!: () => void;
  const held = new Promise<void>((done) => {
    releaseStream = done;
  });
  const askUrl = api + "/projects/" + projects[0].id + "/ask";
  await page.route(askUrl, async (route) => {
    await held;
    const citation = {
      sourceId: "S1",
      fileId: extra.id,
      fileName: extra.name,
      revisionId: extra.revisionId,
      chunkId: randomUUID(),
      pageStart: null,
      pageEnd: null,
      excerpt: "New controlled member",
    };
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body:
        "event: delta\ndata: " +
        JSON.stringify({ text: "New member [S1]" }) +
        "\n\nevent: citations\ndata: " +
        JSON.stringify({ citations: [citation] }) +
        "\n\nevent: done\ndata: " +
        JSON.stringify({ status: "answered" }) +
        "\n\n",
    });
  });
  await page.goto("/projects/" + projects[0].id + "/ask");
  await page.getByLabel("Your question").fill("Controlled map must not expand");
  const askDispatched = page.waitForRequest(
    (request) => request.url() === askUrl && request.method() === "POST",
  );
  await page.getByRole("button", { name: "Ask project", exact: true }).click();
  await askDispatched;
  await page.route(memberUrl, async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    body.files.push(extra);
    body.total++;
    await route.fulfill({ response, json: body });
  });
  const refreshed = page.waitForResponse((response) =>
    response.url().includes("/files?limit=20&offset=0"),
  );
  await page
    .getByRole("button", { name: "Refresh metadata", exact: true })
    .click();
  await refreshed;
  releaseStream();
  await expect(
    page.getByText("Incomplete answer", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("article").getByText("Sources", { exact: true }),
  ).toHaveCount(0);
  await page.unroute(memberUrl);
  await page.unroute(askUrl);

  await configure("B14");
  const sourceMap = Array.from({ length: 12 }, (_, index) => ({
    sourceId: "S" + (index + 1),
    fileId: ready.id,
    fileName: ready.name,
    revisionId: ready.revisionId,
    chunkId: randomUUID(),
    pageStart: null,
    pageEnd: null,
    excerpt: "Controlled excerpt " + (index + 1),
  }));
  const frame = (event: string, data: unknown) =>
    "event: " + event + "\ndata: " + JSON.stringify(data) + "\n\n";
  const answer =
    sourceMap.map((citation) => "[" + citation.sourceId + "]").join(" ") +
    " 😀";
  const valid =
    frame("delta", { text: answer }) +
    frame("citations", { citations: sourceMap }) +
    frame("done", { status: "answered" });
  let current = valid;
  await page.route("**/api/**/ask", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: current,
    }),
  );
  await submitQuestion(
    page,
    "/projects/" + projects[0].id + "/ask",
    "Controlled twelve sources",
  );
  await expect(page.getByText("Answered", { exact: true })).toBeVisible();
  await expect(page.getByRole("article").locator("details")).toHaveCount(12);
  await expect(page.getByRole("article")).toContainText("😀");
  for (const [name, body, route] of [
    ["File S9+ rejection", valid, "/files/" + ready.id],
    [
      "truncated",
      frame("delta", { text: "Provisional" }),
      "/projects/" + projects[0].id + "/ask",
    ],
    [
      "extra EOF",
      valid + frame("done", { status: "answered" }),
      "/projects/" + projects[0].id + "/ask",
    ],
    [
      "wrong revision",
      frame("delta", { text: "[S1]" }) +
        frame("citations", {
          citations: [
            { ...sourceMap[0], revisionId: "000000000000000000000001" },
          ],
        }) +
        frame("done", { status: "answered" }),
      "/projects/" + projects[0].id + "/ask",
    ],
    [
      "oversized delta",
      frame("delta", { text: "😀".repeat(4097) }),
      "/projects/" + projects[0].id + "/ask",
    ],
  ]) {
    current = body;
    await submitQuestion(page, route, name);
    await expect(
      page.getByText("Incomplete answer", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("article").getByText("Sources", { exact: true }),
    ).toHaveCount(0);
  }
  await page.unroute("**/api/**/ask");
  await page.goto("/projects/" + projects[0].id + "/ask");
  const appStyle = await style(page);
  const dialogTrigger = page.getByRole("link", {
    name: "Back to project",
    exact: true,
  });
  await expect(dialogTrigger).toBeVisible();
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /Skip/ })).toBeFocused();
  await removeFile(page, ready);
  for (const project of projects) await removeProject(page, project);
  expect((await control<{ requests: number }>("status")).requests).toBe(0);
  await control("record", {
    id: "CONTROLS",
    status: "PASS",
    authStyle,
    appStyle,
    cases:
      "B01/B03/B04/B09/B10/B11/B14/B16; controlled provider/rare transport/stream boundaries, actual native auth/stores/mutations",
  });
});

test("paid: B02–B08/B13 twelve frozen browser semantics", async ({ page }) => {
  const campaign = await settings();
  const fixtures = corpus();
  const fixture = (key: string) =>
    fixtures.definitions.find((entry) => entry.key === key)!;
  const question = (id: string) =>
    fixtures.semanticCases.find((entry) => entry.id === id)!;
  const resume = process.env.SCOPE_PLAN02_A04_RESUME_PAID === "approved";
  const completed = new Map(
    campaign.checks
      .filter((entry) => entry.id.startsWith("FILE-"))
      .map((entry) => [entry.id, entry]),
  );
  if (resume) {
    const progress = await control<{ requests: number }>("status");
    expect(progress.requests).toBe(8);
    expect(
      (campaign as Campaign & { semantic: unknown[] }).semantic,
    ).toHaveLength(0);
    for (const key of [
      "STANDALONE-PDF",
      "STANDALONE-TXT",
      "PROJECT-A-PDF",
      "PROJECT-B-TXT",
    ])
      expect(completed.has("FILE-" + key)).toBe(true);
  }
  await configure("B01-ACCOUNTS");
  if (!resume) {
    await register(page, campaign.users[0]);
    await logout(page);
    await register(page, campaign.users[1]);
    await logout(page);
  }
  await login(page, campaign.users[0]);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Your workspace", exact: true }),
  ).toBeVisible();
  await control("enablePaid");
  const existing = (key: string) =>
    (completed.get("FILE-" + key) as unknown as { file: FileResult }).file;
  await configure("INGEST-STANDALONE-PDF", true);
  const pdf = resume
    ? existing("STANDALONE-PDF")
    : await upload(page, fixture("standalone-pdf"));
  await configure("INGEST-STANDALONE-TXT", true);
  const root = resume
    ? existing("STANDALONE-TXT")
    : await upload(page, fixture("standalone-txt"));
  const currentProjects = resume
    ? (await control<{ projects: { _id: string; name: string }[] }>("status"))
        .projects
    : [];
  const savedProject = currentProjects.find(
    (entry) => entry.name === "A04 " + campaign.runId,
  );
  const project = resume
    ? { id: savedProject!._id, name: savedProject!.name }
    : await createProject(page, "A04 " + campaign.runId);
  await configure("INGEST-PROJECT-A-PDF", true);
  const a = resume
    ? existing("PROJECT-A-PDF")
    : await upload(page, fixture("project-a-pdf"), project.id);
  await configure("INGEST-PROJECT-B-TXT", true);
  const b = resume
    ? existing("PROJECT-B-TXT")
    : await upload(page, fixture("project-b-txt"), project.id);
  await page.goto("/");
  await expect(page.getByRole("list", { name: "Documents" })).not.toContainText(
    a.name,
  );
  await expect(page.getByRole("list", { name: "Documents" })).not.toContainText(
    b.name,
  );
  await ask(page, "/files/" + pdf.id, question("Q01"));
  await ask(page, "/files/" + root.id, question("Q02"));
  await ask(page, "/projects/" + project.id + "/ask", question("Q03"));
  await ask(page, "/files/" + a.id, question("Q04"));
  await configure("INGEST-PROJECT-A-NEW-TXT", true);
  const currentA = await replace(page, a, fixture("project-a-new-txt"));
  await ask(page, "/projects/" + project.id + "/ask", question("Q05"));
  await ask(page, "/files/" + currentA.id, question("Q06"));
  await configure("INGEST-STANDALONE-NEW-PDF", true);
  const currentRoot = await replace(page, root, fixture("standalone-new-pdf"));
  await ask(page, "/files/" + currentRoot.id, question("Q07"));
  await ask(page, "/projects/" + project.id + "/ask", question("Q08"));
  await ask(page, "/files/" + currentRoot.id, question("Q09"));
  const sibling = await createProject(page, "A04 sibling " + campaign.runId);
  await configure("INGEST-SIBLING-PROJECT-TXT", true);
  const siblingFile = await upload(
    page,
    fixture("sibling-project-txt"),
    sibling.id,
  );
  await ask(page, "/projects/" + sibling.id + "/ask", question("Q10"));
  await logout(page);
  await login(page, campaign.users[1]);
  await page.goto("/projects/" + project.id);
  await expect(
    page.getByRole("heading", { name: "Project unavailable" }),
  ).toBeVisible();
  await page.goto("/files/" + currentA.id);
  await expect(
    page.getByRole("heading", { name: /unavailable/i }),
  ).toBeVisible();
  const foreign = await createProject(page, "A04 foreign " + campaign.runId);
  await configure("INGEST-FOREIGN-TXT", true);
  const foreignFile = await upload(page, fixture("foreign-txt"), foreign.id);
  await ask(page, "/projects/" + foreign.id + "/ask", question("Q11"));
  await logout(page);
  await login(page, campaign.users[0]);
  await ask(page, "/projects/" + project.id + "/ask", question("Q12"));
  await configure("B15");
  const before = await control("status");
  const styles = await style(page);
  await control("record", {
    id: "FIXTURES",
    status: "PASS",
    files: {
      pdf,
      root: currentRoot,
      a: currentA,
      b,
      sibling: siblingFile,
      foreign: foreignFile,
    },
    projects: { project, sibling, foreign },
    before,
    styles,
  });
});

test("persistence: B15 current revisions and sessions after native/store restart", async ({
  page,
}) => {
  test.skip(process.env.SCOPE_PLAN02_A04_PHASE !== "persistence");
  const campaign = await settings();
  const fixture = campaign.checks.find((entry) => entry.id === "FIXTURES")!;
  await configure("B15-PERSISTENCE");
  await login(page, campaign.users[0]);
  for (const key of ["a", "root", "pdf", "b"]) {
    const file = fixture.files![key];
    await page.goto("/files/" + file.id);
    await expect(
      page.getByRole("heading", { name: file.name, exact: true }),
    ).toBeVisible();
    const current = (await (
      await authorized(page, "/files/" + file.id)
    ).json()) as FileResult;
    expect(current.revisionId).toBe(file.revisionId);
    expect(current.projectId).toBe(file.projectId);
  }
  await page.goto("/projects/" + fixture.projects!.project.id + "/ask");
  await expect(
    page.getByRole("list", { name: "Scope documents" }).getByRole("listitem"),
  ).toHaveCount(2);
  await page.reload();
  await expect(page.getByLabel("Your question")).toBeEnabled();
  await control("record", {
    id: "PERSISTENCE",
    status: "PASS",
    current: await control("status"),
  });
});

test("cleanup-browser: B12 normal file then empty project deletion", async ({
  page,
}) => {
  test.skip(process.env.SCOPE_PLAN02_A04_PHASE !== "cleanup");
  const campaign = await settings();
  const fixture = campaign.checks.find((entry) => entry.id === "FIXTURES")!;
  await configure("B12");
  await login(page, campaign.users[0]);
  for (const key of ["a", "b", "root", "pdf", "sibling"])
    await removeFile(page, fixture.files![key]);
  await removeProject(page, fixture.projects!.project);
  await removeProject(page, fixture.projects!.sibling);
  await logout(page);
  await login(page, campaign.users[1]);
  await removeFile(page, fixture.files!.foreign);
  await removeProject(page, fixture.projects!.foreign);
  await expect(
    page.getByText("No projects yet. Create one to collect documents.", {
      exact: true,
    }),
  ).toBeVisible();
  await control("record", {
    id: "NORMAL-CLEANUP",
    status: "PASS",
    current: await control("status"),
  });
});

test("retirement-control: B10 settled revision retirement and observed-member non-expansion", async ({
  page,
}) => {
  const campaign = await settings();
  await configure("B10-SUPPLEMENT");
  await login(page, campaign.users[2]);
  const resumed = process.env.SCOPE_PLAN02_A04_RESUME_RETIREMENT === "approved";
  const current = resumed
    ? await control<{
        requests: number;
        projects: { _id: string; name: string }[];
        files: { _id: string; name: string; project: string }[];
      }>("status")
    : null;
  if (current) expect(current.requests).toBe(0);
  const existingProject = current?.projects.find(
    (item) => item.name === "A04 retirement " + campaign.runId,
  );
  const project = existingProject
    ? { id: existingProject._id, name: existingProject.name }
    : await createProject(page, "A04 retirement " + campaign.runId);
  const existingFile = current?.files.find(
    (item) =>
      item.project === project.id && item.name === "controlled-retirement.txt",
  );
  const file: FileResult = existingFile
    ? await (await authorized(page, "/files/" + existingFile._id)).json()
    : await upload(
        page,
        {
          key: "controlled-retirement",
          scope: "CONTROL",
          format: "txt",
          lines: ["Controlled source fact."],
        },
        project.id,
      );
  await configure("B10-SETTLED-REVISION", false, {
    barrier: "generationEnd",
    text: "Controlled source fact. [S1]",
  });
  const aborted: string[] = [];
  page.on("requestfailed", (request) => {
    if (request.url() === api + "/projects/" + project.id + "/ask")
      aborted.push(request.failure()?.errorText ?? "failed");
  });
  await submitQuestion(
    page,
    "/projects/" + project.id + "/ask",
    "Controlled revision retirement",
  );
  await expect
    .poll(async () =>
      (await control<Event[]>("events", { case: "B10-SETTLED-REVISION" })).some(
        (event) => event.type === "barrier",
      ),
    )
    .toBe(true);
  const memberUrl = api + "/projects/" + project.id + "/files?*";
  await page.route(memberUrl, async (route) => {
    const original = await route.fetch();
    const body = await original.json();
    body.files = body.files.map((item: FileResult) => ({
      ...item,
      revisionId: "000000000000000000000096",
    }));
    await route.fulfill({ response: original, json: body });
  });
  await page
    .getByRole("button", { name: "Refresh metadata", exact: true })
    .click();
  await expect(page.getByRole("article")).toHaveCount(0);
  await control("release");
  await expect.poll(() => aborted.length).toBe(1);
  await expect
    .poll(async () =>
      (await control<Event[]>("events", { case: "B10-SETTLED-REVISION" })).some(
        (event) =>
          event.type === "providerAbortObserved" && event.kind === "generation",
      ),
    )
    .toBe(true);
  await expect(page.getByRole("article")).toHaveCount(0);
  await expect(page.getByText("Answered", { exact: true })).toHaveCount(0);
  await page.unroute(memberUrl);

  await configure("B10-OBSERVED-NONEXPANSION");
  const extraFile = {
    ...file,
    id: "000000000000000000000095",
    revisionId: "000000000000000000000094",
    name: "Observed new member.txt",
  };
  let release!: () => void;
  const held = new Promise<void>((done) => {
    release = done;
  });
  const askUrl = api + "/projects/" + project.id + "/ask";
  await page.route(askUrl, async (route) => {
    await held;
    const citation = {
      sourceId: "S1",
      fileId: extraFile.id,
      fileName: extraFile.name,
      revisionId: extraFile.revisionId,
      chunkId: randomUUID(),
      pageStart: null,
      pageEnd: null,
      excerpt: "Observed new member",
    };
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body:
        "event: delta\ndata: " +
        JSON.stringify({ text: "New member [S1]" }) +
        "\n\nevent: citations\ndata: " +
        JSON.stringify({ citations: [citation] }) +
        "\n\nevent: done\ndata: " +
        JSON.stringify({ status: "answered" }) +
        "\n\n",
    });
  });
  await page.goto("/projects/" + project.id + "/ask");
  await page.getByLabel("Your question").fill("Captured map must stay fixed");
  const posted = page.waitForRequest(
    (request) => request.url() === askUrl && request.method() === "POST",
  );
  await page.getByRole("button", { name: "Ask project", exact: true }).click();
  await posted;
  await page.route(memberUrl, async (route) => {
    const original = await route.fetch();
    const body = await original.json();
    body.files.push(extraFile);
    body.total++;
    await route.fulfill({ response: original, json: body });
  });
  await page
    .getByRole("button", { name: "Refresh metadata", exact: true })
    .click();
  await expect(
    page.getByRole("list", { name: "Scope documents" }).getByRole("listitem"),
  ).toHaveCount(2);
  release();
  await expect(
    page.getByText("Incomplete answer", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("article").getByText("Sources", { exact: true }),
  ).toHaveCount(0);
  await page.unroute(memberUrl);
  await page.unroute(askUrl);
  await removeFile(page, file);
  await removeProject(page, project);
  expect((await control<{ requests: number }>("status")).requests).toBe(0);
  await control("record", {
    id: "RETIREMENT",
    status: "PASS",
    boundary:
      "Controlled metadata/stream, observed post-settlement retirement and fixed map after visible two-member refresh; actual native setup/teardown",
  });
});

test("visual: B16 actual workspace and shared Ask with held fresh snapshot", async ({
  page,
}) => {
  const campaign = await settings();
  const fixture = campaign.checks.find((entry) => entry.id === "FIXTURES")!;
  await configure("B16-SNAPSHOT");
  await login(page, campaign.users[0]);
  const output = "../.stage01/plan02-a04-stage02-" + campaign.runId;
  await page.screenshot({
    path: output + "-workspace-desktop.png",
    fullPage: true,
  });
  await page.goto("/projects/" + fixture.projects!.project.id + "/ask");
  await expect(page.getByLabel("Your question")).toBeEnabled();
  await expect(
    page.getByRole("list", { name: "Scope documents" }).getByRole("listitem"),
  ).toHaveCount(2);
  const memberUrl =
    api + "/projects/" + fixture.projects!.project.id + "/files?*";
  const askUrl = api + "/projects/" + fixture.projects!.project.id + "/ask";
  let release!: () => void;
  const held = new Promise<void>((done) => {
    release = done;
  });
  let waiting = false;
  let completed = false;
  let posts = 0;
  await page.route(memberUrl, async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    expect(body.files).toHaveLength(2);
    waiting = true;
    await held;
    completed = true;
    await route.fulfill({ response, json: body });
  });
  await page.route(askUrl, async (route) => {
    expect(completed).toBe(true);
    posts++;
    expect(route.request().postDataJSON()).toEqual({
      question: "Controlled current document view",
    });
    const f = fixture.files!.a;
    const citation = {
      sourceId: "S1",
      fileId: f.id,
      fileName: f.name,
      revisionId: f.revisionId,
      chunkId: randomUUID(),
      pageStart: null,
      pageEnd: null,
      excerpt: "Employees receive 30 annual leave days.",
    };
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body:
        "event: delta\ndata: " +
        JSON.stringify({
          text: "Employees receive 30 annual leave days [S1].",
        }) +
        "\n\nevent: citations\ndata: " +
        JSON.stringify({ citations: [citation] }) +
        "\n\nevent: done\ndata: " +
        JSON.stringify({ status: "answered" }) +
        "\n\n",
    });
  });
  await page
    .getByLabel("Your question")
    .fill("Controlled current document view");
  await page.getByRole("button", { name: "Ask project", exact: true }).click();
  await expect.poll(() => waiting).toBe(true);
  expect(posts).toBe(0);
  release();
  await expect(page.getByText("Answered", { exact: true })).toBeVisible();
  expect(posts).toBe(1);
  await page.getByRole("article").locator("summary").click();
  await expect(page.getByRole("article")).toContainText(
    "Employees receive 30 annual leave days.",
  );
  const styles = await style(page);
  await page.screenshot({
    path: output + "-project-ask-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.screenshot({
    path: output + "-project-ask-narrow.png",
    fullPage: true,
  });
  await control("record", {
    id: "VISUAL-SNAPSHOT",
    status: "PASS",
    styles,
    boundary:
      "Actual current native workspace/cards; held actual fresh member GET blocks POST until completed; controlled stream/sources for accessibility and screenshot only, no semantic claim",
  });
});

test("coverage-supplement: B13 missing resources and B16 narrow card/source navigation", async ({
  page,
}) => {
  const campaign = await settings();
  expect(
    (
      campaign as Campaign & {
        approval: { limits: { generation: number; http: number } };
      }
    ).approval.limits.generation,
  ).toBe(0);
  expect(
    (
      campaign as Campaign & {
        approval: { limits: { generation: number; http: number } };
      }
    ).approval.limits.http,
  ).toBe(0);
  await configure("B13-MISSING");
  await register(page, campaign.users[2]);
  for (const route of [
    "/projects/000000000000000000000001",
    "/projects/000000000000000000000001/ask",
    "/files/000000000000000000000001",
  ]) {
    await page.goto(route);
    await expect(
      page.getByRole("heading", { name: /unavailable/i }),
    ).toBeVisible();
  }
  for (const endpoint of [
    "/projects/000000000000000000000001",
    "/files/000000000000000000000001",
  ]) {
    expect((await authorized(page, endpoint)).status()).toBe(404);
  }
  const missingEvents = await control<Event[]>("events", {
    case: "B13-MISSING",
  });
  expect(
    missingEvents.filter(
      (e) => e.type === "dispatch" || e.type === "vectorQuery",
    ),
  ).toHaveLength(0);
  await configure("B16-NARROW");
  const project = await createProject(page, "A04 narrow " + campaign.runId);
  const file = await upload(
    page,
    {
      key: "narrow-control",
      scope: "CONTROL",
      format: "txt",
      lines: ["Controlled source fact."],
    },
    project.id,
  );
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/projects/" + project.id + "/ask");
  await page
    .getByRole("list", { name: "Scope documents" })
    .getByRole("link")
    .click();
  await expect(page).toHaveURL(new RegExp("/files/" + file.id + "$"));
  await page.goto("/projects/" + project.id + "/ask");
  const askUrl = api + "/projects/" + project.id + "/ask";
  await page.route(askUrl, async (route) => {
    const citation = {
      sourceId: "S1",
      fileId: file.id,
      fileName: file.name,
      revisionId: file.revisionId,
      chunkId: randomUUID(),
      pageStart: null,
      pageEnd: null,
      excerpt: "Controlled source fact.",
    };
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body:
        "event: delta\ndata: " +
        JSON.stringify({ text: "Controlled source fact. [S1]" }) +
        "\n\nevent: citations\ndata: " +
        JSON.stringify({ citations: [citation] }) +
        "\n\nevent: done\ndata: " +
        JSON.stringify({ status: "answered" }) +
        "\n\n",
    });
  });
  await page.getByLabel("Your question").fill("Controlled narrow question");
  await page.getByLabel("Your question").press("Control+Enter");
  await expect(page.getByText("Answered", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Inspect source S1", exact: true })
    .click();
  await expect(page.getByRole("article").locator("summary")).toBeFocused();
  await expect(page.getByRole("article").locator("blockquote")).toBeVisible();
  await expect(page.getByRole("article").locator("summary")).toBeInViewport();
  await page.getByLabel("Your question").click();
  await expect(page.getByLabel("Your question")).toBeFocused();
  const styles = await style(page);
  await page.unroute(askUrl);
  await removeFile(page, file);
  await removeProject(page, project);
  expect((await control<{ requests: number }>("status")).requests).toBe(0);
  await control("record", {
    id: "COVERAGE-SUPPLEMENT",
    status: "PASS",
    styles,
    boundary:
      "Authenticated actual missing project/detail/Ask/file pages and native404 with zero AI/vector dispatch; actual390px document-card navigation and keyboard composer/source-focus/scroll; controlled source stream only",
  });
});
