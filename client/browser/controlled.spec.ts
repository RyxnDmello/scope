import { createServer } from "node:http";

import { test, expect, type Page, type Route } from "@playwright/test";

const user = {
  id: "111111111111111111111111",
  name: "Synthetic Owner",
  email: "synthetic@example.com",
};
const file = {
  id: "222222222222222222222222",
  projectId: null,
  name: "Synthetic.pdf",
  description: "",
  status: "ready",
  revisionId: "333333333333333333333333",
  mimeType: "application/pdf",
  sizeBytes: 1024,
  createdAt: "2026-12-12T08:00:00.000Z",
  updatedAt: "2026-12-12T08:00:00.000Z",
};
const citation = {
  sourceId: "S1",
  fileId: file.id,
  fileName: file.name,
  revisionId: file.revisionId,
  chunkId: "bb120537-9987-41ef-9b9e-ea1e92c41ad3",
  pageStart: 1,
  pageEnd: 1,
  excerpt: "Synthetic supported café evidence.",
};
const event = (name: string, data: unknown) =>
  "event: " + name + "\ndata: " + JSON.stringify(data) + "\n\n";
const complete = (text = "Supported café [S1].") =>
  event("delta", { text }) +
  event("citations", { citations: [citation] }) +
  event("done", { status: "answered" });
const json = (route: Route, data: unknown, status = 200) =>
  route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(data),
  });

interface ControlledOptions {
  status?: string;
  ask?: (route: Route) => Promise<void>;
  list?: (route: Route) => Promise<void>;
  refresh?: (route: Route) => Promise<void>;
  logout?: (route: Route) => Promise<void>;
}

/** Synthetic browser boundary only: every API request is intercepted, never paid. */
const control = async (page: Page, options: ControlledOptions = {}) => {
  await page.route("http://localhost:8080/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith("/auth/refresh")) {
      await (options.refresh
        ? options.refresh(route)
        : json(route, { user, accessToken: "synthetic-access" }));
      return;
    }
    if (path.endsWith("/auth/logout")) {
      await (options.logout
        ? options.logout(route)
        : route.fulfill({ status: 204 }));
      return;
    }
    if (path.endsWith("/ask")) {
      await (options.ask
        ? options.ask(route)
        : route.fulfill({
            contentType: "text/event-stream",
            body: complete(),
          }));
      return;
    }
    if (path === "/api/files") {
      await (options.list
        ? options.list(route)
        : json(route, { files: [file], total: 1, limit: 5, offset: 0 }));
      return;
    }
    if (path === "/api/files/" + file.id) {
      await json(route, { ...file, status: options.status ?? "ready" });
      return;
    }
    await json(route, { error: "File not found", code: "FILE_NOT_FOUND" }, 404);
  });
};
const submit = async (page: Page) => {
  await page
    .getByLabel("Your question", { exact: true })
    .fill("What is supported?");
  await page.getByRole("button", { name: "Ask document", exact: true }).click();
};

test("native loopback body publishes fragmented UTF-8 before terminal completion", async ({
  page,
}) => {
  let release: () => void = () => {};
  const terminal = new Promise<void>((resolve) => {
    release = resolve;
  });
  const server = createServer(async (request, response) => {
    response.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader(
      "Access-Control-Allow-Headers",
      "authorization,content-type",
    );
    response.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
    if (request.method === "OPTIONS") {
      response.writeHead(204).end();
      return;
    }
    response.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store",
    });
    const bytes = Buffer.from(
      event("delta", { text: "Incremental café [S1]." }),
    );
    const split = bytes.indexOf(Buffer.from("é")) + 1;
    response.write(bytes.subarray(0, split));
    response.write(bytes.subarray(split));
    await terminal;
    response.end(
      event("citations", { citations: [citation] }) +
        event("done", { status: "answered" }),
    );
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Missing fixture listener");
  }
  try {
    await control(page, {
      ask: (route) =>
        route.continue({ url: "http://127.0.0.1:" + address.port + "/ask" }),
    });
    await page.goto("/files/" + file.id);
    await submit(page);
    await expect(
      page.getByText("Incremental café [S1].", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Answering — provisional", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Inspect source S1" }),
    ).toHaveCount(0);
    release();
    await expect(page.getByText("Answered", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Inspect source S1" }),
    ).toBeVisible();
  } finally {
    release();
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("restoration gates reads; temporary failure stays retryable; StrictMode refresh is single-flight", async ({
  page,
}) => {
  let release: () => void = () => {};
  const barrier = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requests: string[] = [];
  let restores = 0;
  await control(page, {
    refresh: async (route) => {
      restores++;
      await barrier;
      await json(
        route,
        { error: "Temporarily unavailable", code: "SERVICE_UNAVAILABLE" },
        503,
      );
    },
  });
  page.on("request", (request) => {
    if (request.url().includes(":8080/api/")) {
      requests.push(new URL(request.url()).pathname);
    }
  });
  await page.goto("/");
  await expect(page.getByText("Restoring your session…")).toBeVisible();
  expect(requests.filter((path) => path.includes("/files"))).toHaveLength(0);
  release();
  await expect(
    page.getByRole("button", { name: "Retry session restoration" }),
  ).toBeVisible();
  expect(restores).toBe(1);
  await page.unroute("http://localhost:8080/api/**");
  await control(page);
  await page.getByRole("button", { name: "Retry session restoration" }).click();
  await expect(
    page.getByRole("heading", { name: "Your documents" }),
  ).toBeVisible();
});

test("workspace loading and network failure recover to an honest empty state", async ({
  page,
}) => {
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let fails = true;
  await control(page, {
    list: async (route) => {
      if (fails) {
        await pending;
        await route.abort("failed");
      } else {
        await json(route, { files: [], total: 0, limit: 5, offset: 0 });
      }
    },
  });
  await page.goto("/");
  await expect(
    page.getByText("Loading documents…", { exact: true }),
  ).toBeVisible();
  release();
  await expect(
    page.getByRole("alert").filter({ hasText: "Service could not be reached" }),
  ).toBeVisible();
  fails = false;
  await page.getByRole("button", { name: "Refresh", exact: true }).click();
  await expect(
    page.getByText("No documents yet", { exact: true }),
  ).toBeVisible();
});

test("account switch cannot publish the previous owner's delayed file list", async ({
  page,
}) => {
  let release: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let switched = false;
  let reads = 0;
  await control(page, {
    list: async (route) => {
      reads++;
      if (!switched) {
        await pending;
        await json(route, {
          files: [file],
          total: 1,
          limit: 5,
          offset: 0,
        }).catch(() => {});
      } else {
        await json(route, { files: [], total: 0, limit: 5, offset: 0 });
      }
    },
  });
  await page.route("http://localhost:8080/api/auth/login", async (route) => {
    switched = true;
    await json(route, {
      user: {
        ...user,
        id: "444444444444444444444444",
        name: "Other synthetic owner",
      },
      accessToken: "other-synthetic-access",
    });
  });
  await page.goto("/");
  await expect.poll(() => reads).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await page.getByLabel("Email", { exact: true }).fill("other@example.com");
  await page
    .getByLabel("Password", { exact: true })
    .fill("Synthetic phrase only");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(
    page.getByText("Other synthetic owner", { exact: true }),
  ).toBeVisible();
  release();
  await expect(
    page.getByText("No documents yet", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(file.name, { exact: true })).toHaveCount(0);
});

for (const mode of ["eof", "malformed", "error", "foreign-citation"] as const) {
  test(
    "controlled " + mode + " stream is incomplete and retry is explicit",
    async ({ page }) => {
      let calls = 0;
      await control(page, {
        ask: async (route) => {
          calls++;
          let body = event("delta", { text: "Provisional café [S1]." });
          if (calls > 1) {
            body = complete();
          }
          if (calls === 1 && mode === "malformed") {
            body += "event: done\ndata: {broken}\n\n";
          }
          if (calls === 1 && mode === "error") {
            body += event("error", {
              error: "Synthetic provider error",
              code: "AI_PROVIDER_UNAVAILABLE",
            });
          }
          if (calls === 1 && mode === "foreign-citation") {
            body +=
              event("citations", {
                citations: [
                  { ...citation, fileId: "444444444444444444444444" },
                ],
              }) + event("done", { status: "answered" });
          }
          await route.fulfill({ contentType: "text/event-stream", body });
        },
      });
      await page.goto("/files/" + file.id);
      await submit(page);
      await expect(
        page.getByText("Incomplete answer", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Inspect source S1" }),
      ).toHaveCount(0);
      expect(calls).toBe(1);
      await page.getByRole("button", { name: "Retry question" }).click();
      await expect(page.getByText("Answered", { exact: true })).toBeVisible();
      expect(calls).toBe(2);
    },
  );
}

test("Stop suppresses a delayed completion without implicit replay", async ({
  page,
}) => {
  let release: () => void = () => {};
  const barrier = new Promise<void>((resolve) => {
    release = resolve;
  });
  let calls = 0;
  await control(page, {
    ask: async (route) => {
      calls++;
      await barrier;
      await route
        .fulfill({ contentType: "text/event-stream", body: complete() })
        .catch(() => {});
    },
  });
  await page.goto("/files/" + file.id);
  await submit(page);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  release();
  await expect(
    page.getByText("Canceled — incomplete", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Answered", { exact: true })).toHaveCount(0);
  expect(calls).toBe(1);
});

test("navigation and Back retire delayed exchanges with no replay", async ({
  page,
}) => {
  let release: () => void = () => {};
  const barrier = new Promise<void>((resolve) => {
    release = resolve;
  });
  let calls = 0;
  await control(page, {
    ask: async (route) => {
      calls++;
      await barrier;
      await route
        .fulfill({ contentType: "text/event-stream", body: complete() })
        .catch(() => {});
    },
  });
  await page.goto("/files/" + file.id);
  await submit(page);
  await page.getByRole("link", { name: "Back to documents" }).click();
  release();
  await expect(
    page.getByRole("heading", { name: "Your documents" }),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: file.name, exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("What is supported?", { exact: true }),
  ).toHaveCount(0);
  expect(calls).toBe(1);
});

test("logout retires delayed Ask and private cache; revocation failure stays honest", async ({
  page,
}) => {
  let release: () => void = () => {};
  const barrier = new Promise<void>((resolve) => {
    release = resolve;
  });
  await control(page, {
    ask: async (route) => {
      await barrier;
      await route
        .fulfill({ contentType: "text/event-stream", body: complete() })
        .catch(() => {});
    },
    logout: (route) =>
      json(
        route,
        { error: "Revocation unavailable", code: "SERVICE_UNAVAILABLE" },
        503,
      ),
  });
  await page.goto("/files/" + file.id);
  await submit(page);
  await page.getByRole("button", { name: "Log out" }).click();
  release();
  await expect(
    page.getByText(/Server logout could not be confirmed/),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: file.name, exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText("Supported café", { exact: false })).toHaveCount(
    0,
  );
});

for (const status of ["processing", "failed", "deleting"]) {
  test(
    "controlled lifecycle " + status + " prevents Ask and conflicting edits",
    async ({ page }) => {
      await control(page, { status });
      await page.goto("/files/" + file.id);
      await expect(
        page.getByText("Ask is unavailable", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Ask document" }),
      ).toHaveCount(0);
      await expect(
        page.getByRole("button", { name: "Edit " + file.name, exact: true }),
      ).toBeDisabled();
      if (status === "processing") {
        await expect(
          page.getByRole("button", { name: "Delete " + file.name }),
        ).toBeDisabled();
      }
    },
  );
}

test("safe Markdown, sources, keyboard and narrow viewport", async ({
  page,
}) => {
  const untrustedName =
    '<img src="https://evil.test/name.png" onerror="alert(1)">';
  const untrustedExcerpt = "<script>alert(1)</script> Literal source text.";
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().startsWith("https://evil.test")) {
      externalRequests.push(request.url());
    }
  });
  await control(page, {
    ask: (route) =>
      route.fulfill({
        contentType: "text/event-stream",
        body:
          event("delta", {
            text: "**Supported** [S1]. ![remote](https://evil.test/image.png) [navigate](https://evil.test) <script>alert(1)</script>",
          }) +
          event("citations", {
            citations: [
              {
                ...citation,
                fileName: untrustedName,
                excerpt: untrustedExcerpt,
              },
            ],
          }) +
          event("done", { status: "answered" }),
      }),
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/files/" + file.id);
  await submit(page);
  await expect(page.getByText("Answered", { exact: true })).toBeVisible();
  await expect(
    page.locator(
      ".answer-markdown img,.answer-markdown a,.answer-markdown script",
    ),
  ).toHaveCount(0);
  const source = page.getByRole("button", { name: "Inspect source S1" });
  await source.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details")).toHaveAttribute("open", "");
  await expect(page.locator("summary")).toContainText(untrustedName);
  await expect(page.locator("blockquote")).toHaveText(untrustedExcerpt);
  await expect(page.locator("details img,details script")).toHaveCount(0);
  expect(externalRequests).toHaveLength(0);
  expect(
    await page
      .locator("summary")
      .evaluate((element) => element === document.activeElement),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
