import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    restoreMocks: true,
    fileParallelism: false,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    exclude: ["browser/**", "node_modules/**"],
  },
});
