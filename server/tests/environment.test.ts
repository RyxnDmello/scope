import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "dotenv";

vi.mock("dotenv", () => ({ config: vi.fn() }));

const dotenv = await vi.importActual<typeof import("dotenv")>("dotenv");

let directory: string;
let fixture: string;

beforeEach(async () => {
  vi.resetModules();
  vi.mocked(config).mockReset();

  directory = await mkdtemp(join(tmpdir(), "scope-dotenv-"));
  fixture = join(directory, ".env");

  await writeFile(
    fixture,
    'PORT=8123\nACCESS_TOKEN_ISSUER="synthetic fixture issuer"\n',
  );

  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv("PORT", undefined);
  vi.stubEnv("ACCESS_TOKEN_ISSUER", undefined);

  // Exercise real dotenv parsing against a synthetic file, never server/.env.
  vi.mocked(config).mockImplementation((options) =>
    dotenv.config({ ...options, path: fixture }),
  );
});

afterEach(async () => {
  vi.unstubAllEnvs();
  vi.resetModules();
  await rm(directory, { recursive: true, force: true });
});

describe("dotenv configuration boundary", () => {
  it("loads before validation using a module-relative path and suppresses logging", async () => {
    const log = vi.spyOn(console, "log");
    const { default: env } = await import("@constants/environment");

    expect(env.GLOBAL.PORT).toBe(8123);
    expect(env.SECRET.ACCESS_TOKEN_ISSUER).toBe("synthetic fixture issuer");
    expect(config).toHaveBeenCalledWith({
      path: new URL("../.env", import.meta.url),
      override: false,
      quiet: true,
    });
    expect(log).not.toHaveBeenCalled();
  });

  it("preserves injected settings ahead of file defaults", async () => {
    vi.stubEnv("PORT", "8999");
    vi.stubEnv("ACCESS_TOKEN_ISSUER", "injected issuer");

    const { default: env } = await import("@constants/environment");

    expect(env.GLOBAL.PORT).toBe(8999);
    expect(env.SECRET.ACCESS_TOKEN_ISSUER).toBe("injected issuer");
  });

  it("permits an absent file when injected configuration is complete", async () => {
    vi.stubEnv("PORT", "8080");
    vi.stubEnv("ACCESS_TOKEN_ISSUER", "injected issuer");
    fixture = join(directory, "absent.env");

    await expect(import("@constants/environment")).resolves.toBeDefined();
  });

  it("rejects unreadable files without exposing diagnostics", async () => {
    vi.mocked(config).mockReturnValue({
      error: Object.assign(new Error("private fixture path"), {
        code: "EACCES",
      }),
    });

    await expect(import("@constants/environment")).rejects.toThrow(
      /^Unable to load server configuration$/,
    );
  });

  it("rejects invalid loaded settings with a safe validation error", async () => {
    await writeFile(
      fixture,
      "ACCESS_TOKEN_ISSUER=synthetic\nPORT=private-invalid-value\n",
    );

    await expect(import("@constants/environment")).rejects.toThrow(
      /^Invalid server configuration$/,
    );
  });

  it("skips all dotenv file access in test mode", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("ACCESS_TOKEN_ISSUER", "synthetic test issuer");

    const { default: env } = await import("@constants/environment");

    expect(env.SECRET.ACCESS_TOKEN_ISSUER).toBe("synthetic test issuer");
    expect(config).not.toHaveBeenCalled();
  });
});
