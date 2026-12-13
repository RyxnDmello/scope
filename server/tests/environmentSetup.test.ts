import { spawnSync } from "node:child_process";
import {
  mkdtemp,
  mkdir,
  readFile,
  writeFile,
  rm,
  access,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { parse } from "dotenv";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { readEnvironment } from "@constants/environment";

let directory: string;
const targets = [".env", "server/.env", "client/.env"];

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "scope-env-setup-"));
  await mkdir(join(directory, "server/scripts"), { recursive: true });
  await mkdir(join(directory, "client"), { recursive: true });

  // Copy only safe templates and the helper into a synthetic fresh checkout.
  for (const target of targets) {
    await writeFile(
      join(directory, target + ".example"),
      await readFile(new URL("../../" + target + ".example", import.meta.url)),
    );
  }
  await writeFile(
    join(directory, "server/scripts/setupEnvironment.mjs"),
    await readFile(new URL("../scripts/setupEnvironment.mjs", import.meta.url)),
  );
});

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

const run = () =>
  spawnSync(
    process.execPath,
    [join(directory, "server/scripts/setupEnvironment.mjs")],
    {
      cwd: directory,
      encoding: "utf8",
      timeout: 10000,
    },
  );

describe("fresh environment setup with blank templates", () => {
  it("generates valid independent secrets/defaults while leaving provider provisioning explicit", async () => {
    const result = run();
    expect(result.status).toBe(0);

    for (const target of targets) {
      const templateText = await readFile(
        join(directory, target + ".example"),
        "utf8",
      );
      const outputText = await readFile(join(directory, target), "utf8");
      const example = parse(templateText);
      const generated = parse(outputText);
      expect(Object.values(example).every((value) => value === "")).toBe(true);
      expect(Object.keys(generated).join(",")).toBe(
        Object.keys(example).join(","),
      );
      expect(
        outputText
          .replace(/\r\n/g, "\n")
          .replace(/^([A-Z_][A-Z0-9_]*)=[^\r\n]*/gm, "$1="),
      ).toBe(templateText.replace(/\r\n/g, "\n"));
      expect(templateText).toContain(
        "# ======================================================",
      );
    }

    const server = parse(await readFile(join(directory, "server/.env")));
    const root = parse(await readFile(join(directory, ".env")));
    const template = parse(
      await readFile(join(directory, "server/.env.example")),
    );
    expect(Object.keys(server).join(",")).toBe(Object.keys(template).join(","));
    expect(Object.values(template).every((value) => value === "")).toBe(true);
    expect(server.GEMINI_API_KEY).toBe("");
    expect(() => readEnvironment(server)).toThrow(
      "Invalid server configuration",
    );

    const configured = readEnvironment({
      ...server,
      GEMINI_API_KEY: "synthetic-not-a-provider-key",
    });
    expect(configured.GLOBAL.HOST).toBe("127.0.0.1");
    expect(configured.AI.EMBEDDING_DIMENSIONS).toBe(768);
    expect(
      new URL(server.MONGODB_URI!).password === root.SCOPE_MONGODB_PASSWORD,
    ).toBe(true);
    expect(root.SCOPE_SERVER_PORT).toBe("8080");
    expect(root.SCOPE_CLIENT_PORT).toBe("3000");
    const client = parse(await readFile(join(directory, "client/.env")));
    expect(root.NEXT_PUBLIC_API_URL === client.NEXT_PUBLIC_API_URL).toBe(true);
    const secrets = [
      server.ACCESS_TOKEN_SECRET!,
      server.REFRESH_TOKEN_SECRET!,
      server.REFRESH_TOKEN_COOKIE_SECRET!,
    ];
    expect(new Set(secrets).size).toBe(3);
    expect(
      secrets.every(
        (secret) =>
          !result.stdout.includes(secret) && !result.stderr.includes(secret),
      ),
    ).toBe(true);
  });

  it.each(targets)(
    "refuses any existing %s before creating other destinations",
    async (target) => {
      const marker = "synthetic-existing-file";
      await writeFile(join(directory, target), marker);

      const result = run();

      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("refusing to overwrite");
      expect(await readFile(join(directory, target), "utf8")).toBe(marker);
      for (const other of targets.filter((entry) => entry !== target)) {
        await expect(access(join(directory, other))).rejects.toMatchObject({
          code: "ENOENT",
        });
      }
    },
  );

  it.each(targets)(
    "rejects unknown variables in %s.example before writing any file",
    async (target) => {
      const path = join(directory, target + ".example");
      await writeFile(
        path,
        (await readFile(path, "utf8")) + "UNKNOWN_SETTING=\n",
      );

      const result = run();

      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain(
        "Unsupported environment template variable",
      );
      for (const destination of targets) {
        await expect(
          access(join(directory, destination)),
        ).rejects.toMatchObject({ code: "ENOENT" });
      }
    },
  );
});
