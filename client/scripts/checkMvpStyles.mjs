import assert from "node:assert/strict";
import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, basename } from "node:path";

import { chromium } from "playwright";

// Controlled CSS/font check only: no application service, API, store or provider.
export const checkStyles = async ({ outputPath, screenshots = false } = {}) => {
  const client = fileURLToPath(new URL("../", import.meta.url));
  const output = resolve(
    client,
    outputPath ?? "../.stage01/a05-stage01/style.json",
  );
  await mkdir(resolve(output, ".."), { recursive: true });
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
  assert.ok(variable, "Build must contain local Poppins variable");
  assert.ok(
    !styles.includes("fonts.googleapis.com") &&
      !styles.includes("fonts.gstatic.com"),
  );
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const observations = [];
  const requests = [];
  try {
    const page = await browser.newPage();
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      assert.equal(
        url.origin,
        "https://scope-style.invalid",
        "Unexpected network request",
      );
      assert.ok(
        url.pathname.endsWith(".ttf"),
        "Only bundled fonts may be requested",
      );
      requests.push(url.pathname);
      const bytes = await readFile(
        resolve(client, ".next/static/media", basename(url.pathname)),
      );
      await route.fulfill({ contentType: "font/ttf", body: bytes });
    });
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.setContent(
        '<!doctype html><html class="' +
          variable +
          '"><head><base href="https://scope-style.invalid/"><style>' +
          styles +
          '</style></head><body><a class="skip-link" href="#main-content">Skip to content</a><header class="site-shell"><nav class="workspace-navigation"><a href="#main-content">Workspace</a></nav></header><main id="main-content" class="workspace"><h1>Workspace</h1><section class="ask-panel"><ul class="document-cards">' +
          Array.from(
            { length: 20 },
            (_, i) =>
              '<li class="min-w-0 rounded-lg border border-border bg-muted p-3">Document ' +
              i +
              "</li>",
          ).join("") +
          '</ul><div class="ask-exchanges answer-markdown"><p>Answer [S12]</p><pre><code>const value = 1;</code></pre><details><summary>Trusted source</summary>Excerpt</details></div><form class="ask-composer bg-muted"><label for="question">Your question</label><textarea id="question"></textarea><input placeholder="Metadata"><p id="style-ready" class="text-muted-foreground">Ready</p><p id="style-error" class="field-error">Failed</p><button class="button">Ask project</button></form></section><div role="dialog"><h2>Confirmation</h2><label><input type="checkbox">Confirm</label></div></main></body></html>',
      );
      await page.evaluate(async () => {
        await Promise.all(
          [400, 500, 600, 700].map((weight) =>
            document.fonts.load(weight + " 16px poppins"),
          ),
        );
        await document.fonts.ready;
      });
      const result = await page.evaluate(() => {
        const colorHex = (color) => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const context = canvas.getContext("2d");
          context.fillStyle = color;
          context.fillRect(0, 0, 1, 1);
          return [...context.getImageData(0, 0, 1, 1).data]
            .slice(0, 3)
            .map((value) => value.toString(16).padStart(2, "0"))
            .join("");
        };
        const color = (selector, property) =>
          colorHex(
            getComputedStyle(document.querySelector(selector))[property],
          );
        const root = getComputedStyle(document.documentElement);
        return {
          scheme: root.colorScheme,
          background: getComputedStyle(document.body).backgroundColor,
          fonts: [
            ...document.querySelectorAll(
              "h1,h2,label,button,input,textarea,pre,code,summary",
            ),
          ].map((element) => getComputedStyle(element).fontFamily),
          loaded: [400, 500, 600, 700].every((weight) =>
            document.fonts.check(weight + " 16px poppins"),
          ),
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          navigation: getComputedStyle(document.querySelector(".site-shell"))
            .position,
          composer: getComputedStyle(document.querySelector("form")).position,
          palette: {
            foreground: color("body", "color"),
            background: color("body", "backgroundColor"),
            muted: color("#style-ready", "color"),
            surface: color("form", "backgroundColor"),
            error: color("#style-error", "color"),
            focus: colorHex(root.getPropertyValue("--ring")),
            elevated: colorHex(root.getPropertyValue("--elevated")),
          },
        };
      });
      assert.equal(result.scheme, "dark");
      assert.equal(result.background, "rgb(10, 10, 10)");
      assert.ok(
        result.loaded &&
          result.fonts.every((family) =>
            family.toLowerCase().startsWith("poppins"),
          ),
      );
      assert.equal(result.overflow, false);
      assert.equal(result.navigation, width >= 1024 ? "fixed" : "static");
      assert.equal(result.composer, "sticky");
      await page.keyboard.press("Tab");
      await page.waitForFunction(
        () => document.activeElement?.textContent === "Skip to content",
      );
      observations.push({ width, ...result });
      if (screenshots) {
        await page.screenshot({
          path: output.replace(/\.json$/, "-" + width + ".png"),
          fullPage: true,
        });
      }
    }
    assert.ok(requests.length >= 4);
    const luminance = (hex) => {
      const components = hex
        .match(/../g)
        .map((component) => parseInt(component, 16) / 255)
        .map((value) =>
          value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
        );
      return (
        0.2126 * components[0] + 0.7152 * components[1] + 0.0722 * components[2]
      );
    };
    const contrast = (first, second) => {
      const values = [luminance(first), luminance(second)].sort(
        (a, b) => b - a,
      );
      return (values[0] + 0.05) / (values[1] + 0.05);
    };
    const palette = observations.at(-1).palette;
    const ratios = {
      foreground: contrast(palette.foreground, palette.background),
      muted: contrast(palette.muted, palette.surface),
      focus: contrast(palette.focus, palette.elevated),
      error: contrast(palette.error, palette.surface),
      ready: contrast(palette.muted, palette.surface),
    };
    assert.ok(Object.values(ratios).every((ratio) => ratio >= 4.5));
    await mkdir(resolve(client, "../.stage01"), { recursive: true });
    await writeFile(
      output,
      JSON.stringify(
        {
          boundary:
            "controlled built CSS/font/markup; no native application or live requests",
          browser: browser.version(),
          observations,
          requests,
          contrast: ratios,
        },
        null,
        2,
      ) + "\n",
    );
    console.log(
      "PASS controlled local-font, palette, responsive, keyboard and contrast checks; " +
        browser.version(),
    );
  } finally {
    await browser.close();
  }
};
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await checkStyles();
