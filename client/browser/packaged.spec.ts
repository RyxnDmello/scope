import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test, expect, type Page } from "@playwright/test";

// Reuses the native campaign's login/upload/stream observers against final containers.
const directory = resolve("../.stage01/a04-stage03");
const api = "http://localhost:8080/api";
const mode = process.env.SCOPE_PACKAGED_ACCEPTANCE;
test.skip(
  !["initial", "restart", "boundary", "cleanup"].includes(mode ?? ""),
  "Approved final-container campaign only",
);
interface Campaign {
  runId: string;
  emails: string[];
  password: string;
  users: string[];
  files: FixtureFile[];
  collection: string;
}
interface FixtureFile {
  id: string;
  revisionId: string;
  name: string;
  status: string;
  user: string;
}
const campaign = async (): Promise<Campaign> =>
  JSON.parse(await readFile(resolve(directory, "current.json"), "utf8"));
const coordinate = (...args: string[]) =>
  execFileSync(
    process.execPath,
    [resolve("../server/scripts/acceptancePackagedStage03.mjs"), ...args],
    {
      env: { ...process.env, SCOPE_PACKAGED_ACCEPTANCE: "approved" },
      stdio: "pipe",
    },
  );
const checkpoint = async (..._unused: unknown[]) => {
  coordinate("checkpoint");
  return campaign();
};
const reserve = (kind: string, label: string) =>
  coordinate("reserve", kind, label);
const login = async (page: Page, settings: Campaign, owner = 0) => {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(settings.emails[owner]);
  await page.getByLabel("Password", { exact: true }).fill(settings.password);
  const response = page.waitForResponse(api + "/auth/login");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  const result = await response;
  expect(result.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "Your documents" }),
  ).toBeVisible();
  return (await result.json()) as { accessToken: string; user: { id: string } };
};

const upload = async (page: Page, settings: Campaign, name: string) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Upload", exact: true }).click();
  await page
    .getByLabel("Document", { exact: true })
    .setInputFiles(resolve(directory, "fixtures", name));
  const response = page.waitForResponse(
    (value) =>
      value.url() === api + "/files" && value.request().method() === "POST",
  );
  await page
    .getByRole("button", { name: "Upload document", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Processing document…" }),
  ).toBeDisabled();
  const result = await response;
  expect(result.status()).toBe(201);
  const file = (await result.json()) as FixtureFile;
  expect(file.status).toBe("ready");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await checkpoint(page.request, settings);
  return file;
};

const ask = async (
  page: Page,
  question: string,
  status: "Answered" | "Insufficient evidence",
  pattern?: RegExp,
) => {
  expect(Buffer.byteLength(question)).toBeLessThanOrEqual(512);
  const exchange = page.getByRole("article", {
    name: "Question: " + question,
    exact: true,
  });
  await page.getByLabel("Your question", { exact: true }).fill(question);
  const proof = await page.evaluateHandle((questionText) => {
    const result = { incremental: false, disconnect: () => {} };
    const observer = new MutationObserver(() => {
      const article = [...document.querySelectorAll("article")].find(
        (element) =>
          element.getAttribute("aria-label") === "Question: " + questionText,
      );
      const status = article?.querySelector('[role="status"]')?.textContent;
      const provisional = article?.querySelector(
        "p.whitespace-pre-wrap",
      )?.textContent;
      if (
        status === "Answering — provisional" &&
        provisional &&
        provisional !== "Waiting for an answer…"
      ) {
        result.incremental = true;
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    result.disconnect = () => observer.disconnect();
    return result;
  }, question);
  const started = Date.now();
  try {
    await page
      .getByRole("button", { name: "Ask document", exact: true })
      .click();
    await expect(
      exchange.getByText("Answering — provisional", { exact: true }),
    ).toBeVisible();
    await expect(exchange.getByText(status, { exact: true })).toBeVisible({
      timeout: 60000,
    });
    if (pattern) {
      await expect(exchange.locator(".answer-markdown")).toContainText(pattern);
    }
    expect(await proof.evaluate((result) => result.incremental)).toBe(true);
    return { exchange, elapsedMs: Date.now() - started };
  } finally {
    await proof.evaluate((result) => result.disconnect());
    await proof.dispose();
  }
};

test("approved final-container workflow", async ({
  page,
  browser,
  request,
}) => {
  test.skip(
    !["initial", "restart"].includes(mode ?? ""),
    "Separate boundary/deletion checks",
  );
  test.setTimeout(240000);
  const settings = await campaign();
  const checks: string[] = [];
  const errors: string[] = [];
  const timings: number[] = [];
  page.on("pageerror", (error) => errors.push(error.name));
  const record = async (check: string) => {
    checks.push(check);
    await writeFile(
      resolve(directory, mode + ".json"),
      JSON.stringify({ runId: settings.runId, checks, timings }, null, 2) +
        "\n",
    );
  };
  const register = async (target: Page, owner: number) => {
    await target.goto("/register");
    await target
      .getByLabel("Name", { exact: true })
      .fill("Packaged Owner " + owner);
    await target
      .getByLabel("Email", { exact: true })
      .fill(settings.emails[owner]);
    await target
      .getByLabel("Password", { exact: true })
      .fill(settings.password);
    const response = target.waitForResponse(api + "/auth/register");
    await target
      .getByRole("button", { name: "Create account", exact: true })
      .click();
    expect((await response).status()).toBe(201);
    await expect(
      target.getByRole("heading", { name: "Your documents" }),
    ).toBeVisible();
    await checkpoint();
  };
  if (mode === "initial") {
    if (!settings.users.length) {
      await register(page, 0);
      await page.getByRole("button", { name: "Log out", exact: true }).click();
    }
  }
  const auth = await login(page, settings);
  const cookie = (await page.context().cookies(api)).find(
    (value) => value.httpOnly,
  );
  expect(cookie?.sameSite).toBe("Strict");
  expect(cookie?.secure).toBe(false);
  const headers = {
    Authorization: "Bearer " + auth.accessToken,
    Origin: "http://localhost:3000",
  };
  const allowed = await request.get(api + "/files", { headers });
  expect(allowed.headers()["access-control-allow-origin"]).toBe(headers.Origin);
  expect(allowed.headers()["access-control-allow-credentials"]).toBe("true");
  const denied = await request.get(api + "/files", {
    headers: { ...headers, Origin: "http://unapproved.invalid" },
  });
  expect(denied.headers()["access-control-allow-origin"]).toBeUndefined();
  expect(
    (
      await request.post(api + "/auth/logout", {
        headers: { Origin: "http://unapproved.invalid" },
      })
    ).status(),
  ).toBe(403);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Your documents" }),
  ).toBeVisible();
  await record(
    "real registration/login/restoration; HttpOnly Strict HTTP cookie; exact credentialed CORS and mutation Origin protection",
  );
  if (mode === "initial") {
    for (const name of ["handbook.pdf", "agreement.txt"]) {
      reserve("upload", name);
      await upload(page, settings, name);
    }
    await record("real PDF/TXT processing to ready through final Linux server");
    const foreignContext = await browser.newContext();
    try {
      const foreignPage = await foreignContext.newPage();
      await register(foreignPage, 1);
      reserve("upload", "foreign.txt");
      await upload(foreignPage, settings, "foreign.txt");
    } finally {
      await foreignContext.close();
    }
    await record(
      "conflicting foreign-owner document indexed before live retrieval",
    );
  }
  const state = await checkpoint();
  const pdf = state.files.find(
    (file) => file.user === auth.user.id && file.name === "handbook.pdf",
  );
  const txt = state.files.find(
    (file) => file.user === auth.user.id && file.name === "agreement.txt",
  );
  expect(Boolean(pdf && txt)).toBe(true);
  if (!pdf || !txt) throw new Error("Campaign fixtures missing");
  await page.goto("/files/" + pdf.id);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: pdf.name, exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(0);
  if (mode === "initial") {
    reserve("ask", "pdf-supported");
    const answer = await ask(
      page,
      "What is the incident hotline extension?",
      "Answered",
      /428/,
    );
    timings.push(answer.elapsedMs);
    await expect(answer.exchange.locator("summary")).toContainText(
      "Physical PDF page 2",
    );
    await expect(answer.exchange.locator(".answer-markdown")).not.toContainText(
      /999|VIOLET-FOREIGN/,
    );
    await answer.exchange
      .getByRole("button", { name: "Inspect source S1" })
      .click();
    await expect(answer.exchange.locator("summary").first()).toBeFocused();
    await page
      .getByRole("link", { name: "Back to documents", exact: true })
      .click();
    await page.goBack();
    await expect(
      page.getByRole("heading", { name: pdf.name, exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(0);
    await record(
      "actual incremental Gemini PDF answer and physical-page-2 trusted citation; direct load/reload/history clears exchanges",
    );
  }
  await page.goto("/files/" + txt.id);
  if (mode === "initial") {
    reserve("ask", "txt-partial");
    const answer = await ask(
      page,
      "How many days of written notice terminate the agreement, and who is the company's CEO?",
      "Answered",
      /30/,
    );
    timings.push(answer.elapsedMs);
    await expect(answer.exchange.locator(".answer-markdown")).toContainText(
      /not|doesn't|cannot|unknown|unspecified|missing/i,
    );
    await expect(answer.exchange.locator("summary")).toContainText(
      "agreement.txt",
    );
    await expect(answer.exchange.locator("summary")).not.toContainText(
      "Physical PDF",
    );
    await record(
      "actual TXT partial answer identifies unsupported CEO; trusted TXT citation has null physical pages",
    );
  } else {
    reserve("ask", "restart-abstention");
    const answer = await ask(
      page,
      "What is the annual renewal price in dollars?",
      "Insufficient evidence",
    );
    timings.push(answer.elapsedMs);
    await expect(answer.exchange.locator("summary")).toHaveCount(0);
    await record(
      "persisted owned documents usable after full container restart; actual live unsupported-question abstention with no citations",
    );
  }
  if (mode === "initial") {
    const points = async () => {
      const response = await request.post(
        `http://127.0.0.1:6333/collections/${settings.collection}/points/scroll`,
        {
          data: {
            limit: 20,
            with_payload: true,
            with_vector: true,
            filter: {
              must: [
                { key: "file_id", match: { value: txt.id } },
                { key: "user_id", match: { value: auth.user.id } },
              ],
            },
          },
        },
      );
      expect(response.status()).toBe(200);
      return (await response.json()).result.points;
    };
    const before = await points();
    await page
      .getByRole("button", { name: "Edit " + txt.name, exact: true })
      .click();
    await page
      .getByLabel("Description", { exact: true })
      .fill("Packaged metadata persistence proof");
    const update = page.waitForResponse(
      (value) =>
        value.url() === api + "/files/" + txt.id &&
        value.request().method() === "PATCH",
    );
    await page
      .getByRole("button", { name: "Save changes", exact: true })
      .click();
    const changed = await (await update).json();
    expect(changed.id).toBe(txt.id);
    expect(changed.revisionId).toBe(txt.revisionId);
    expect(await points()).toEqual(before);
    await record(
      "metadata editing preserves identity, revision and exact vectors/payloads",
    );
    const otherContext = await browser.newContext();
    const other = await otherContext.newPage();
    try {
      await login(other, settings, 1);
      const foreign = (await checkpoint()).files.find(
        (file) => file.user !== auth.user.id,
      );
      if (!foreign) throw new Error("Foreign fixture missing");
      await other.goto("/files/" + pdf.id);
      await expect(
        other.getByRole("heading", { name: "Document unavailable" }),
      ).toBeVisible();
      for (const id of [foreign.id, "ffffffffffffffffffffffff"]) {
        expect(
          (await request.get(api + "/files/" + id, { headers })).status(),
        ).toBe(404);
        expect(
          (
            await request.post(api + "/files/" + id + "/ask", {
              headers,
              data: { question: "What is the incident hotline extension?" },
            })
          ).status(),
        ).toBe(404);
        await page.goto("/files/" + id);
        await expect(
          page.getByRole("heading", { name: "Document unavailable" }),
        ).toBeVisible();
        await expect(
          page.getByLabel("Your question", { exact: true }),
        ).toHaveCount(0);
      }
      await page.goto("/files/not-an-id");
      await expect(
        page.getByRole("heading", { name: "File not found" }),
      ).toBeVisible();
      await record(
        "two-owner API/browser resource and Ask isolation; missing/invalid direct routes rejected before provider",
      );
    } finally {
      await otherContext.close();
    }
    await page.goto("/");
    await page.getByRole("button", { name: "Log out", exact: true }).click();
    await login(page, settings, 1);
    await expect(
      page.getByRole("link", { name: "foreign.txt", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "handbook.pdf", exact: true }),
    ).toHaveCount(0);
    await page.reload();
    await expect(
      page.getByRole("link", { name: "foreign.txt", exact: true }),
    ).toBeVisible();
    expect(
      (
        await page.request.post(api + "/auth/logout", {
          headers: { Origin: "http://localhost:3000" },
        })
      ).status(),
    ).toBe(204);
    await page.getByRole("button", { name: "Refresh", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Log in", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("foreign.txt", { exact: true })).toHaveCount(0);
    await record(
      "logout/account switching/reload isolates private cache; actual revoked session retires memory identity",
    );
  } else {
    const persisted = await request.get(api + "/files/" + txt.id, { headers });
    expect((await persisted.json()).description).toBe(
      "Packaged metadata persistence proof",
    );
    await record(
      "metadata, users, sessions, file identities and revision persistence",
    );
  }
  expect(errors).toEqual([]);
  await record("no page errors or hydration exceptions");
});

test("packaged extraction failure remains unavailable for Ask", async ({
  page,
  request,
}) => {
  test.skip(mode !== "boundary", "Explicit synthetic failure boundary only");
  const settings = await campaign();
  const auth = await login(page, settings);
  await page.getByRole("button", { name: "Upload", exact: true }).click();
  await page.getByLabel("Document", { exact: true }).setInputFiles({
    name: "malformed.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\nSynthetic invalid PDF structure\n%%EOF\n"),
  });
  const response = page.waitForResponse(
    (value) =>
      value.url() === api + "/files" && value.request().method() === "POST",
  );
  await page
    .getByRole("button", { name: "Upload document", exact: true })
    .click();
  expect((await response).status()).toBe(422);
  const state = await checkpoint();
  const failed = state.files.find(
    (file) => file.user === auth.user.id && file.name === "malformed.pdf",
  );
  expect(failed?.status).toBe("failed");
  if (!failed) throw new Error("Failed synthetic file missing");
  await page.goto("/files/" + failed.id);
  await expect(page.getByLabel("Your question", { exact: true })).toHaveCount(
    0,
  );
  const rejected = await request.post(api + "/files/" + failed.id + "/ask", {
    headers: {
      Authorization: "Bearer " + auth.accessToken,
      Origin: "http://localhost:3000",
    },
    data: { question: "What does this document say?" },
  });
  expect(rejected.status()).toBe(409);
  await writeFile(
    resolve(directory, "boundary.json"),
    JSON.stringify(
      {
        runId: settings.runId,
        failedFile: failed.id,
        upload: 422,
        ask: 409,
        providerCalls: 0,
      },
      null,
      2,
    ) + "\n",
  );
});

test("packaged fixture deletion through final application", async ({
  page,
}) => {
  test.skip(mode !== "cleanup", "Only after live and restart acceptance");
  const settings = await campaign();
  for (const owner of [0, 1]) {
    const auth = await login(page, settings, owner);
    const state = await checkpoint();
    for (const file of state.files.filter(
      (item) => item.user === auth.user.id,
    )) {
      await page.goto("/files/" + file.id);
      await page
        .getByRole("button", { name: "Delete " + file.name, exact: true })
        .click();
      const deleted = page.waitForResponse(
        (value) =>
          value.url() === api + "/files/" + file.id &&
          value.request().method() === "DELETE",
      );
      await page
        .getByRole("button", { name: "Delete permanently", exact: true })
        .click();
      expect((await deleted).status()).toBe(204);
      await expect(
        page.getByRole("heading", { name: "Your documents" }),
      ).toBeVisible();
      await page.goto("/files/" + file.id);
      await expect(
        page.getByRole("heading", { name: "Document unavailable" }),
      ).toBeVisible();
    }
    await page.goto("/");
    await expect(
      page.getByText("No documents yet", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Log out", exact: true }).click();
  }
});
