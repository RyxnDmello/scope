import assert from "node:assert/strict";
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

// Offline browser audit of markup captured by presentation.test.tsx from actual
// components using synthetic transport. No app, server, datastore or provider.
const client = fileURLToPath(new URL("../", import.meta.url));
const evidence = resolve(
  client,
  process.env.SCOPE_A05_EVIDENCE_DIR ?? "../.stage01/a05-stage01",
);
const baseline = process.env.SCOPE_A05_BASELINE === "1";
const chunks = resolve(client, ".next/static/chunks");
const styles = (
  await Promise.all(
    (await readdir(chunks))
      .filter((name) => name.endsWith(".css"))
      .map((name) => readFile(resolve(chunks, name), "utf8")),
  )
).join("\n");
const variable = styles.match(
  /\.([a-zA-Z0-9_]+_variable)\{--font-poppins:/,
)?.[1];
assert.ok(variable);
const screenshots = resolve(evidence, baseline ? "before" : "after");
await mkdir(screenshots, { recursive: true });
const fixtures = (await readdir(resolve(evidence, "markup"))).filter((name) =>
  name.endsWith(".html"),
);
assert.ok(
  fixtures.length >= 10,
  "Generate the complete offline component fixtures first",
);
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = [];
const unexpected = [];
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (
      url.origin !== "https://scope-style.invalid" ||
      !url.pathname.endsWith(".ttf")
    ) {
      unexpected.push(url.origin + url.pathname);
      await route.abort();
      return;
    }
    await route.fulfill({
      contentType: "font/ttf",
      body: await readFile(
        resolve(client, ".next/static/media", basename(url.pathname)),
      ),
    });
  });
  for (const fixture of fixtures) {
    const markup = await readFile(resolve(evidence, "markup", fixture), "utf8");
    assert.ok(!markup.includes("<script"));
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1448, 1086],
    ]) {
      await page.setViewportSize({ width, height });
      await page.setContent(
        '<!doctype html><html lang="en" class="' +
          variable +
          '"><head><base href="https://scope-style.invalid/"><style>' +
          styles +
          "</style></head><body>" +
          markup +
          "</body></html>",
      );
      await page.evaluate(async () => {
        await document.fonts.ready;
      });
      const observations = await page.evaluate(() => {
        const box = (element) => {
          const rect = element.getBoundingClientRect();
          return {
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom,
            width: rect.width,
            height: rect.height,
          };
        };
        const shell = document.querySelector(".site-shell");
        const dialog = document.querySelector('[role="dialog"]');
        const composer = document.querySelector(".ask-composer");
        const rgb = (value) =>
          value
            .match(/[\d.]+/g)
            .slice(0, 3)
            .map(Number);
        const luminance = (color) =>
          rgb(color)
            .map((value) => {
              const channel = value / 255;
              return channel <= 0.04045
                ? channel / 12.92
                : ((channel + 0.055) / 1.055) ** 2.4;
            })
            .reduce(
              (sum, value, index) =>
                sum + value * [0.2126, 0.7152, 0.0722][index],
              0,
            );
        const contrast = (foreground, background) => {
          const values = [luminance(foreground), luminance(background)].sort(
            (a, b) => b - a,
          );
          return (values[0] + 0.05) / (values[1] + 0.05);
        };
        const root = getComputedStyle(document.documentElement);
        const value = (name) => {
          const probe = document.createElement("span");
          probe.style.color = root.getPropertyValue(name);
          document.body.append(probe);
          const color = getComputedStyle(probe).color;
          probe.remove();
          return color;
        };
        return {
          font: getComputedStyle(document.body).fontFamily,
          contrast: {
            text: contrast(value("--foreground"), value("--background")),
            muted: contrast(value("--muted-foreground"), value("--elevated")),
            ready: contrast(value("--ready-fg"), value("--ready-bg")),
            processing: contrast(
              value("--processing-fg"),
              value("--processing-bg"),
            ),
            citation: contrast(value("--citation"), value("--elevated")),
          },
          title: document.querySelector("h1")
            ? box(document.querySelector("h1"))
            : null,
          overflow: document.documentElement.scrollWidth > innerWidth,
          shell: shell
            ? { position: getComputedStyle(shell).position, ...box(shell) }
            : null,
          main: box(document.querySelector("main")),
          dialog: dialog ? box(dialog) : null,
          composer: composer
            ? {
                position: getComputedStyle(composer).position,
                ...box(composer),
              }
            : null,
          reader: document.querySelector(".ask-conversation .ask-exchanges")
            ? box(document.querySelector(".ask-exchanges"))
            : null,
          cards: document.querySelectorAll(".document-card").length,
          unnamedButtons: [...document.querySelectorAll("button")].filter(
            (button) =>
              !(button.getAttribute("aria-label") || button.textContent.trim()),
          ).length,
          reducedMotion: getComputedStyle(
            document.querySelector("button") ?? document.body,
          ).transitionDuration,
          overwideControls: [
            ...document.querySelectorAll("button,input,textarea,summary"),
          ].filter((element) => box(element).width > innerWidth).length,
        };
      });
      if (observations.overflow) {
        console.log(
          fixture,
          width,
          await page.evaluate(() =>
            [...document.querySelectorAll("body *")]
              .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
              .slice(0, 12)
              .map((el) => ({
                tag: el.tagName,
                classes: el.className,
                right: el.getBoundingClientRect().right,
              })),
          ),
        );
      }
      assert.equal(
        observations.overflow,
        false,
        fixture + " viewport overflow at " + width,
      );
      assert.ok(
        observations.font.toLowerCase().includes("poppins"),
        "Local Poppins required",
      );
      if (!baseline)
        for (const [role, ratio] of Object.entries(observations.contrast))
          assert.ok(ratio >= 4.5, fixture + " " + role + " contrast " + ratio);
      assert.equal(observations.unnamedButtons, 0, fixture + " unnamed button");
      assert.equal(observations.overwideControls, 0);
      assert.equal(observations.reducedMotion, "0s");
      if (observations.shell) {
        assert.equal(
          observations.shell.position,
          width >= 1024 ? "fixed" : "static",
        );
        if (width >= 1024) {
          assert.equal(observations.shell.width, baseline ? 240 : 275);
          assert.equal(observations.main.left, baseline ? 240 : 275);
        }
      }
      if (observations.dialog) {
        assert.ok(
          observations.dialog.left >= 15 &&
            observations.dialog.right <= width - 15,
        );
        assert.ok(
          observations.dialog.top >= 15 &&
            observations.dialog.bottom <= height - 15,
        );
      } else {
        await page.keyboard.press("Tab");
        assert.equal(
          await page.evaluate(() => document.activeElement?.textContent),
          "Skip to content",
        );
        assert.equal(
          await page
            .locator(".skip-link")
            .evaluate((element) => getComputedStyle(element).outlineStyle),
          "solid",
        );
      }
      if (observations.composer) {
        assert.equal(observations.composer.position, "sticky");
      }
      if (observations.reader) {
        assert.ok(
          observations.reader.bottom <= observations.composer.top + 1,
          fixture +
            " at " +
            width +
            ": composer must not cover reader " +
            JSON.stringify({
              reader: observations.reader,
              composer: observations.composer,
            }),
        );
      }
      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        window.scrollTo(0, 0);
      });
      await page.screenshot({
        path: resolve(
          screenshots,
          fixture.replace(".html", "-" + width + ".png"),
        ),
        fullPage: width !== 1448,
      });
      if (fixture === "file-answer.html") {
        await page.locator(".source-excerpt").last().scrollIntoViewIfNeeded();
        await page.screenshot({
          path: resolve(screenshots, "file-source-" + width + ".png"),
          fullPage: true,
        });
      }
      results.push({ fixture, width, ...observations });
    }
  }
  assert.deepEqual(unexpected, []);
  await writeFile(
    resolve(evidence, baseline ? "before.json" : "presentation.json"),
    JSON.stringify(
      {
        boundary:
          "Offline actual component markup, synthetic data/transport, built CSS and local fonts; no application services",
        browser: browser.version(),
        results,
        unexpected,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    "PASS " +
      results.length +
      " offline component/viewport audits; screenshots: " +
      screenshots,
  );
} finally {
  await browser.close();
}
