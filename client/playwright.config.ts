import { defineConfig } from "@playwright/test";

export default defineConfig({
  workers: 1,
  retries: 0,
  timeout: 60000,
  reporter: "list",
  testDir: "./browser",
  fullyParallel: false,
  outputDir: "../.stage01/a04-stage02/playwright",
  expect: {
    timeout: 15000,
  },
  use: {
    baseURL: "http://localhost:3000",
    trace: "off",
    video: "off",
    channel: "chrome",
    screenshot: "off",
    browserName: "chromium",
  },
});
