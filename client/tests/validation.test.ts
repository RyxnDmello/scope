import { describe, expect, it } from "vitest";

import { parseApiUrl } from "@config/public.config";

import {
  authSchema,
  loginSchema,
  registerSchema,
  userSchema,
} from "@validators/auth.validator";
import {
  fileSchema,
  fileListSchema,
  questionSchema,
  updateSchema,
  uploadSchema,
  paginationSchema,
} from "@validators/file.validator";
import { citationSchema } from "@validators/rag.validator";
import {
  errorSchema,
  parseEmpty,
  parseJson,
} from "@validators/response.validator";

import { auth, user, file, citation, json } from "./fixtures";

describe("public configuration", () => {
  it.each(["http://localhost:8080/api/", "https://example.com/prefix/api///"])(
    "normalizes %s",
    (value) => {
      expect(parseApiUrl(value).endsWith("/")).toBe(false);
    },
  );
  it.each([
    undefined,
    "",
    "/api",
    "ftp://host/api",
    "http://user:pass@host/api",
    "http://host/api?q=1",
    "http://host/api#x",
    "http://host/%2fapi",
  ])("rejects invalid base %s", (value) => {
    expect(() => parseApiUrl(value)).toThrow();
  });
});
describe("actual public DTO and form boundaries", () => {
  it.each([
    ["user", userSchema, user],
    ["auth", authSchema, auth],
    ["file", fileSchema, file],
    ["citation", citationSchema, citation],
  ])("accepts exact %s DTO", (_name, schema, input) => {
    expect(schema.safeParse(input).success).toBe(true);
    expect(schema.safeParse({ ...input, owner: "foreign" }).success).toBe(
      false,
    );
  });
  it.each(["processing", "ready", "failed", "deleting"])(
    "accepts file lifecycle %s",
    (status) => {
      expect(fileSchema.safeParse({ ...file, status }).success).toBe(true);
    },
  );
  it.each([
    { id: "bad" },
    { id: "A".repeat(24) },
    { projectId: "not-a-canonical-project" },
    { revisionId: null },
    { sizeBytes: -1 },
    { mimeType: "image/png" },
    { createdAt: "yesterday" },
    { status: "uploaded" },
    { name: "" },
  ])("rejects malformed file fields %j", (patch) => {
    expect(fileSchema.safeParse({ ...file, ...patch }).success).toBe(false);
  });
  it("accepts actual list shape and rejects inconsistent pagination", () => {
    const page = { files: [file], total: 1, limit: 50, offset: 0 };
    expect(fileListSchema.safeParse(page).success).toBe(true);
    expect(fileListSchema.safeParse({ ...page, total: 0 }).success).toBe(false);
    expect(fileListSchema.safeParse({ ...page, limit: 0 }).success).toBe(false);
    expect(paginationSchema.parse({})).toEqual({ limit: 50, offset: 0 });
  });
  it("mirrors Unicode registration/login constraints and preserves passwords", () => {
    const input = {
      name: "  李 😀  ",
      email: " TEST@EXAMPLE.COM ",
      password: " ".repeat(15),
    };
    expect(registerSchema.parse(input)).toEqual({
      ...input,
      name: "李 😀",
      email: "test@example.com",
    });
    expect(
      registerSchema.safeParse({ ...input, password: "😀".repeat(128) })
        .success,
    ).toBe(true);
    expect(
      registerSchema.safeParse({ ...input, password: "😀".repeat(129) })
        .success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({ ...input, password: "x".repeat(14) }).success,
    ).toBe(false);
    expect(
      loginSchema.parse({ email: user.email, password: " " }).password,
    ).toBe(" ");
    expect(
      loginSchema.safeParse({ email: user.email, password: "" }).success,
    ).toBe(false);
  });
  it("allows only metadata and independent questions", () => {
    expect(updateSchema.safeParse({}).success).toBe(false);
    expect(updateSchema.safeParse({ description: "" }).success).toBe(true);
    expect(updateSchema.safeParse({ status: "ready" }).success).toBe(false);
    expect(questionSchema.parse({ question: "  hello  " })).toEqual({
      question: "hello",
    });
    expect(
      questionSchema.safeParse({ question: "😀".repeat(2000) }).success,
    ).toBe(true);
    expect(
      questionSchema.safeParse({ question: "x".repeat(2001) }).success,
    ).toBe(false);
    expect(
      questionSchema.safeParse({ question: "why", history: [] }).success,
    ).toBe(false);
  });
  it("accepts one bounded PDF/TXT without trusting signatures", () => {
    expect(
      uploadSchema.safeParse({
        file: new File(["hello"], "hello.txt", { type: "text/plain" }),
      }).success,
    ).toBe(true);
    expect(
      uploadSchema.safeParse({
        file: new File(["hello"], "hello.pdf", { type: "" }),
      }).success,
    ).toBe(true);
    expect(
      uploadSchema.safeParse({ file: new File([], "empty.txt") }).success,
    ).toBe(false);
    expect(
      uploadSchema.safeParse({ file: new File(["x"], "bad.exe") }).success,
    ).toBe(false);
    expect(
      uploadSchema.safeParse({
        file: new File([new Uint8Array(20 * 1024 * 1024 + 1)], "big.txt"),
      }).success,
    ).toBe(false);
  });
  it("enforces exact error envelopes and empty responses", async () => {
    expect(
      errorSchema.safeParse({ error: "Safe", code: "FILE_NOT_READY" }).success,
    ).toBe(true);
    expect(errorSchema.safeParse({ error: "<html>", code: null }).success).toBe(
      false,
    );
    await expect(
      parseEmpty(new Response(null, { status: 204 })),
    ).resolves.toBeUndefined();
    await expect(parseEmpty(json({}))).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
    await expect(
      parseJson(userSchema)(json({ ...user, id: "foreign" })),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
    await expect(
      parseJson(userSchema)(new Response("<html>")),
    ).rejects.toMatchObject({ code: "INVALID_RESPONSE" });
  });
});
