import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from "@playwright/test";

const mode = process.env.SCOPE_NATIVE_ACCEPTANCE;
const directory = resolve("../.stage01/a04-stage02");
const api = "http://localhost:8080/api";

interface Campaign {
  runId: string;
  emails: string[];
  password: string;
  capability: string;
  controlUrl: string;
}

interface FixtureFile {
  id: string;
  revisionId: string;
  name: string;
  status: string;
  user: string;
}

// Explicit opt-in: the default browser suite must never spend money or write stores.
test.skip(
  !["dev", "production", "cleanup"].includes(mode ?? ""),
  "Approved live campaign only",
);

const campaign = async (): Promise<Campaign> =>
  JSON.parse(await readFile(resolve(directory, "current.json"), "utf8"));

const checkpoint = async (request: APIRequestContext, settings: Campaign) => {
  const response = await request.get(settings.controlUrl + "/status", {
    headers: { Authorization: "Bearer " + settings.capability },
  });
  expect(response.status()).toBe(200);
  return (await response.json()) as { files: FixtureFile[]; users: string[] };
};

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

test("approved native application workflow", async ({
  page,
  browser,
  request,
}) => {
  test.skip(mode === "cleanup", "Separate fixture deletion step");
  test.setTimeout(240000);
  const settings = await campaign();
  const evidence: {
    runId: string;
    mode: string | undefined;
    checks: string[];
    timings: number[];
  } = {
    runId: settings.runId,
    mode,
    checks: [],
    timings: [],
  };
  if (process.env.SCOPE_NATIVE_RESUME === "1") {
    const previous = JSON.parse(
      await readFile(resolve(directory, "native-" + mode + ".json"), "utf8"),
    );
    expect(previous.runId).toBe(settings.runId);
    evidence.checks = previous.checks;
    evidence.timings = previous.timings;
  }
  const wasVerified = (prefix: string) =>
    evidence.checks.some((check) => check.startsWith(prefix));
  const record = async (check: string) => {
    if (!evidence.checks.includes(check)) {
      evidence.checks.push(check);
    }
    await writeFile(
      resolve(directory, "native-" + mode + ".json"),
      JSON.stringify(evidence, null, 2) + "\n",
    );
  };
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.name));
  const auth = await login(page, settings);
  const cookies = await page.context().cookies(api);
  const refresh = cookies.find((cookie) => cookie.httpOnly);
  expect(Boolean(refresh)).toBe(true);
  expect(refresh?.sameSite).toBe("Strict");
  expect(refresh?.secure).toBe(false);
  const cors = await request.get(api + "/files", {
    headers: {
      Origin: "http://localhost:3000",
      Authorization: "Bearer " + auth.accessToken,
    },
  });
  expect(cors.status()).toBe(200);
  expect(cors.headers()["access-control-allow-origin"]).toBe(
    "http://localhost:3000",
  );
  expect(cors.headers()["access-control-allow-credentials"]).toBe("true");
  const deniedCors = await request.get(api + "/files", {
    headers: {
      Origin: "http://unapproved.invalid",
      Authorization: "Bearer " + auth.accessToken,
    },
  });
  expect(deniedCors.headers()["access-control-allow-origin"]).toBeUndefined();
  await record(
    "actual login, HttpOnly/Strict local HTTP cookie and exact credentialed CORS",
  );

  let state = await checkpoint(request, settings);
  if (mode === "dev") {
    for (const name of [
      "handbook.pdf",
      "agreement.txt",
      "note1.txt",
      "note2.txt",
      "note3.txt",
      "note4.txt",
    ]) {
      if (
        !state.files.some(
          (file) => file.user === auth.user.id && file.name === name,
        )
      ) {
        await upload(page, settings, name);
        state = await checkpoint(request, settings);
      }
    }
    await page.goto("/");
    await expect(page.getByText("6 documents", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("list", { name: "Documents" }).getByRole("listitem"),
    ).toHaveCount(5);
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(
      page.getByRole("list", { name: "Documents" }).getByRole("listitem"),
    ).toHaveCount(1);
    await page.getByRole("button", { name: "Previous", exact: true }).click();
    await expect(
      page.getByRole("list", { name: "Documents" }).getByRole("listitem"),
    ).toHaveCount(5);
    await record(
      "real PDF/TXT uploads ready, actual total and five-item offset pagination",
    );

    await page.getByRole("button", { name: "Upload", exact: true }).click();
    for (const fixture of [
      {
        name: "bad.exe",
        mimeType: "application/octet-stream",
        buffer: Buffer.from("unsupported"),
      },
      { name: "empty.txt", mimeType: "text/plain", buffer: Buffer.alloc(0) },
      {
        name: "large.txt",
        mimeType: "text/plain",
        buffer: Buffer.alloc(20 * 1024 * 1024 + 1),
      },
    ]) {
      await page.getByLabel("Document", { exact: true }).setInputFiles(fixture);
      await expect(
        page.getByText("Choose one PDF or TXT up to 20 MiB", { exact: true }),
      ).toBeVisible();
    }
    await page.keyboard.press("Escape");
    expect(
      await page
        .getByRole("button", { name: "Upload", exact: true })
        .evaluate((element) => element === document.activeElement),
    ).toBe(true);
    await record(
      "unsupported, empty and oversized upload validation; Escape and focus restoration",
    );
  }

  const pdf = state.files.find(
    (file) => file.user === auth.user.id && file.name === "handbook.pdf",
  );
  const txt = state.files.find(
    (file) => file.user === auth.user.id && file.name === "agreement.txt",
  );
  expect(Boolean(pdf && txt)).toBe(true);
  if (!pdf || !txt) {
    throw new Error("Approved fixtures missing");
  }
  let asks = 0;
  page.on("request", (value) => {
    if (value.url().endsWith("/ask")) {
      asks++;
    }
  });
  await page.goto("/files/" + pdf.id);
  await expect(
    page.getByRole("heading", { name: pdf.name, exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: pdf.name, exact: true }),
  ).toBeVisible();
  expect(asks).toBe(0);
  if (!wasVerified("deep link/reload")) {
    const answer = await ask(
      page,
      "What is the incident hotline extension?",
      "Answered",
      /428/,
    );
    evidence.timings.push(answer.elapsedMs);
    await expect(answer.exchange.locator("summary")).toContainText(
      "Physical PDF page 1",
    );
    await answer.exchange
      .getByRole("button", { name: "Inspect source S1" })
      .click();
    expect(
      await answer.exchange
        .locator("summary")
        .first()
        .evaluate((element) => element === document.activeElement),
    ).toBe(true);
    await page
      .getByRole("link", { name: "Back to documents", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Your documents" }),
    ).toBeVisible();
    await page.goBack();
    await expect(
      page.getByRole("heading", { name: pdf.name, exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(0);
    expect(asks).toBe(1);
    await record(
      "deep link/reload restores; actual PDF answer/citation; Back clears exchanges without replay",
    );
  }

  await page.goto("/files/" + txt.id);
  await expect(
    page.getByRole("heading", { name: txt.name, exact: true }),
  ).toBeVisible();
  if (!wasVerified("live TXT partial")) {
    const partial = await ask(
      page,
      "How many days of written notice terminate the agreement, and who is the company's CEO?",
      "Answered",
      /30/,
    );
    evidence.timings.push(partial.elapsedMs);
    await expect(partial.exchange.locator(".answer-markdown")).toContainText(
      /(not|doesn't|does not|cannot|unknown|isn't|is not|unspecified|missing)/i,
    );
    await expect(partial.exchange.locator("summary")).toContainText(
      "agreement.txt",
    );
    await expect(partial.exchange.locator("summary")).not.toContainText(
      "Physical PDF",
    );
    const abstention = await ask(
      page,
      "What is the annual renewal price in dollars?",
      "Insufficient evidence",
    );
    evidence.timings.push(abstention.elapsedMs);
    await expect(abstention.exchange.locator("summary")).toHaveCount(0);
    await record(
      "live TXT partial answer identifies unsupported CEO; TXT has no page; unsupported price abstains",
    );
  }

  if (mode === "dev") {
    if (!wasVerified("metadata edit")) {
      const vectorPoints = async () => {
        const response = await request.post(
          "http://127.0.0.1:6333/collections/scope_a02_a03_acceptance_chunks/points/scroll",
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
      const beforeVectors = await vectorPoints();
      await page
        .getByRole("button", { name: "Edit " + txt.name, exact: true })
        .click();
      await page
        .getByLabel("Description", { exact: true })
        .fill("Synthetic metadata update only");
      const update = page.waitForResponse(
        (value) =>
          value.url() === api + "/files/" + txt.id &&
          value.request().method() === "PATCH",
      );
      await page
        .getByRole("button", { name: "Save changes", exact: true })
        .click();
      expect((await update).status()).toBe(200);
      const changed = await (await update).json();
      expect(changed.id).toBe(txt.id);
      expect(changed.revisionId).toBe(txt.revisionId);
      expect(
        JSON.stringify(await vectorPoints()) === JSON.stringify(beforeVectors),
      ).toBe(true);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await record(
        "metadata edit preserves canonical identity, revision and exact vector/payload values",
      );
    }

    // Wire fixture: a correctly signed, already-expired JWT reaches the actual
    // server. This checks real expiry/refresh without waiting fifteen minutes.
    const serverRequire = createRequire(resolve("../server/package.json"));
    const { parse } = serverRequire("dotenv");
    const { SignJWT } = serverRequire("jose");
    const privateSettings = parse(
      await readFile(resolve("../server/.env"), "utf8"),
    );
    const claims = JSON.parse(
      Buffer.from(auth.accessToken.split(".")[1], "base64url").toString(),
    );
    const now = Math.floor(Date.now() / 1000);
    const expired = await new SignJWT({
      ...claims,
      iat: now - 120,
      exp: now - 60,
    })
      .setProtectedHeader({ alg: "HS512", typ: "JWT" })
      .sign(Buffer.from(privateSettings.ACCESS_TOKEN_SECRET));
    let expiredInjected = false;
    let expiredRejected = false;
    let refreshes = 0;
    page.on("response", (response) => {
      if (
        response.url() === api + "/auth/refresh" &&
        response.status() === 200
      ) {
        refreshes++;
      }
      if (
        response.url().startsWith(api + "/files") &&
        response.status() === 401
      ) {
        expiredRejected = true;
      }
    });
    await page.route(api + "/files?*", async (route) => {
      // StrictMode may cancel its first mount GET before a response. Keep the
      // wire fixture active until an actual 401 has reached the browser.
      if (!expiredRejected) {
        expiredInjected = true;
        await route.continue({
          headers: {
            ...route.request().headers(),
            authorization: "Bearer " + expired,
          },
        });
      } else {
        await route.continue();
      }
    });
    await page
      .getByRole("link", { name: "Back to documents", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Your documents" }),
    ).toBeVisible();
    await expect(page.getByText("6 documents", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Refresh", exact: true }).click();
    await expect.poll(() => expiredInjected && expiredRejected).toBe(true);
    await expect.poll(() => refreshes).toBe(1);
    await page.unroute(api + "/files?*");
    await record(
      "actual expired signed token rejected; one refresh and safe GET retry (wire fixture)",
    );

    const otherContext = await browser.newContext();
    const other = await otherContext.newPage();
    await other.goto("/register");
    if (!state.users.some((id) => id !== auth.user.id)) {
      await other.getByLabel("Name", { exact: true }).fill("Stage Two Owner B");
      await other.getByLabel("Email", { exact: true }).fill(settings.emails[1]);
      await other
        .getByLabel("Password", { exact: true })
        .fill(settings.password);
      await other
        .getByRole("button", { name: "Create account", exact: true })
        .click();
      await expect(
        other.getByRole("heading", { name: "Your documents" }),
      ).toBeVisible();
      await expect(
        other.getByText("No documents yet", { exact: true }),
      ).toBeVisible();
      await checkpoint(request, settings);
    } else {
      await login(other, settings, 1);
    }
    state = await checkpoint(request, settings);
    let foreign = state.files.find((file) => file.user !== auth.user.id);
    if (!foreign) {
      foreign = await upload(other, settings, "foreign.txt");
    }
    await other.goto("/files/" + pdf.id);
    await expect(
      other.getByRole("heading", { name: "Document unavailable" }),
    ).toBeVisible();
    await expect(other.getByText("428", { exact: false })).toHaveCount(0);
    await otherContext.close();
    const foreignResponse = await page.request.get(
      api + "/files/" + foreign.id,
      { headers: { Authorization: "Bearer " + auth.accessToken } },
    );
    expect(foreignResponse.status()).toBe(404);
    await page.goto("/files/" + foreign.id);
    await expect(
      page.getByRole("heading", { name: "Document unavailable" }),
    ).toBeVisible();
    await expect(page.getByText("FOREIGN-99", { exact: false })).toHaveCount(0);
    await page.goto("/files/ffffffffffffffffffffffff");
    await expect(
      page.getByRole("heading", { name: "Document unavailable" }),
    ).toBeVisible();
    await page.goto("/files/not-an-id");
    await expect(
      page.getByRole("heading", { name: "File not found" }),
    ).toBeVisible();
    await page.goto("/files");
    await expect(
      page.getByRole("heading", { name: /could not be found/i }),
    ).toBeVisible();
    await record(
      "actual two-owner API/browser isolation; missing/invalid routes; no standalone files page",
    );

    await page.goto("/");
    await page.getByRole("button", { name: "Log out", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Log in", exact: true }),
    ).toBeVisible();
    await page.getByLabel("Email", { exact: true }).fill(settings.emails[0]);
    await page
      .getByLabel("Password", { exact: true })
      .fill("Incorrect synthetic phrase!");
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: /invalid|incorrect/i }),
    ).toBeVisible();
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
    // Revoke this exact browser session through the real logout endpoint while
    // retaining the page's memory JWT. Its next GET must retire that identity.
    const revoked = await page.request.post(api + "/auth/logout", {
      headers: { Origin: "http://localhost:3000" },
    });
    expect(revoked.status()).toBe(204);
    await page.getByRole("button", { name: "Refresh", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Log in", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("foreign.txt", { exact: true })).toHaveCount(0);
    await record(
      "invalid credentials, logout/account switch/reload isolate state; actual revoked session retires private cache",
    );
  }

  expect(errors).toEqual([]);
  await record("no browser page errors or hydration exceptions");
});

test("native fixture deletion and empty workspace", async ({
  page,
  request,
}) => {
  test.skip(
    mode !== "cleanup",
    "Only after live answer acceptance is complete",
  );
  test.setTimeout(120000);
  const settings = await campaign();
  const checks: string[] = [];
  for (const owner of [0, 1]) {
    const auth = await login(page, settings, owner);
    const state = await checkpoint(request, settings);
    const owned = state.files
      .filter((file) => file.user === auth.user.id)
      .sort((left, right) => left.id.localeCompare(right.id));
    for (const file of owned) {
      if (owned.length === 6 && file === owned[0]) {
        await page.getByRole("button", { name: "Next", exact: true }).click();
        await expect(
          page.getByRole("list", { name: "Documents" }).getByRole("listitem"),
        ).toHaveCount(1);
      }
      const trigger = page.getByRole("button", {
        name: "Delete " + file.name,
        exact: true,
      });
      await trigger.click();
      await expect(page.getByText(/This cannot be undone/)).toBeVisible();
      await page.keyboard.press("Escape");
      expect(
        await trigger.evaluate((element) => element === document.activeElement),
      ).toBe(true);
      await trigger.click();
      const removed = page.waitForResponse(
        (response) =>
          response.url() === api + "/files/" + file.id &&
          response.request().method() === "DELETE",
      );
      await page
        .getByRole("button", { name: "Delete permanently", exact: true })
        .click();
      expect((await removed).status()).toBe(204);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(trigger).toHaveCount(0);
      await expect(
        page.getByRole("heading", { name: "Your documents" }),
      ).toBeFocused();
      const missing = await request.get(api + "/files/" + file.id, {
        headers: { Authorization: "Bearer " + auth.accessToken },
      });
      expect(missing.status()).toBe(404);
      const vectors = await request.post(
        "http://127.0.0.1:6333/collections/scope_a02_a03_acceptance_chunks/points/count",
        {
          data: {
            exact: true,
            filter: {
              must: [
                { key: "user_id", match: { value: auth.user.id } },
                { key: "file_id", match: { value: file.id } },
              ],
            },
          },
        },
      );
      expect(vectors.status()).toBe(200);
      expect((await vectors.json()).result.count).toBe(0);
      await checkpoint(request, settings);
      checks.push("canonical/vector deletion and focus: " + file.id);
    }
    await expect(
      page.getByText("No documents yet", { exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Log out", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Log in", exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Log in", exact: true }),
    ).toBeVisible();
  }
  await writeFile(
    resolve(directory, "native-cleanup.json"),
    JSON.stringify(
      { runId: settings.runId, checks, emptyWorkspaces: 2, logoutReload: true },
      null,
      2,
    ) + "\n",
  );
});
