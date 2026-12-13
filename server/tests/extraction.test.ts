import { readFileSync } from "node:fs";

import type {} from "multer";
import { describe, expect, it, vi } from "vitest";

import extractDocument from "@services/ingestion/extractDocument";
import validateUpload from "@services/ingestion/validateUpload";

import {
  countDocumentTokens,
  loadDocumentLibraries,
} from "@config/document.config";

import env from "@constants/environment";

import { createOperation } from "@utils/operation";

import { syntheticPdf } from "./fixtures/pdf.ts";
import {
  longTextRecords,
  qualificationFixtures,
} from "./fixtures/extraction.ts";

const run = async (
  bytes: Buffer,
  mimeType: "application/pdf" | "text/plain",
) => {
  const operation = createOperation(30000);

  try {
    return await extractDocument(bytes, mimeType, operation);
  } finally {
    operation.dispose();
  }
};

const upload = (
  bytes: Buffer,
  originalname = "sample.txt",
  mimetype = "text/plain",
) =>
  ({
    buffer: bytes,
    originalname,
    mimetype,
    size: bytes.length,
  }) as Express.Multer.File;

describe("actual qualified extraction and local tokenizer", () => {
  it("loads public parser and splitter APIs and counts known local tokens", async () => {
    const libraries = await loadDocumentLibraries();

    expect(libraries.PDFParse).toBeTypeOf("function");
    expect(libraries.RecursiveCharacterTextSplitter).toBeTypeOf("function");
    expect(countDocumentTokens("Hello world")).toBe(2);
    expect(countDocumentTokens("李 😀")).toBeGreaterThan(0);
  });

  it.each(qualificationFixtures)(
    "retains the approved sampled evidence: $name",
    async (fixture) => {
      const chunks = await run(fixture.bytes, fixture.mimeType);
      const found = fixture.facts.filter((fact) =>
        chunks.some(
          (chunk) =>
            chunk.pageStart === fact.page &&
            chunk.pageEnd === fact.page &&
            fact.pattern.test(chunk.text),
        ),
      );

      expect(found.length).toBeGreaterThanOrEqual(fixture.minimumFacts);
      expect(
        chunks.every(
          (chunk, index) =>
            chunk.chunkIndex === index &&
            chunk.contentType === "text" &&
            countDocumentTokens(chunk.text) <= 512,
        ),
      ).toBe(true);
      expect(chunks.map((chunk) => chunk.text).join("\n")).not.toContain(
        "\uFFFD",
      );
    },
  );

  it("preserves UTF-8 evidence and null TXT provenance", async () => {
    const chunks = await run(
      Buffer.from("Unicode 李 😀\n\nLeave entitlement is 24 days.\n"),
      "text/plain",
    );

    expect(chunks.map((chunk) => chunk.text).join("\n")).toContain("李 😀");
    expect(
      chunks.every(
        (chunk) => chunk.pageStart === null && chunk.pageEnd === null,
      ),
    ).toBe(true);
  });

  it("covers a long document deterministically with bounded actual tokens and overlap", async () => {
    const bytes = Buffer.from(
      Array.from(
        { length: 800 },
        (_, index) => "Evidence " + index + " records a distinct source fact.",
      ).join(" "),
    );

    const first = await run(bytes, "text/plain");
    const second = await run(bytes, "text/plain");

    expect(first).toEqual(second);
    expect(first.length).toBeGreaterThan(8);
    expect(
      first.every(
        (chunk, index) =>
          chunk.chunkIndex === index && countDocumentTokens(chunk.text) <= 512,
      ),
    ).toBe(true);

    for (let index = 0; index < 800; index++) {
      expect(
        first.some((chunk) =>
          chunk.text.includes("Evidence " + index + " records"),
        ),
      ).toBe(true);
    }

    expect(first[1]?.text.slice(0, 30)).toBeTruthy();
    expect(first[0]?.text).toContain(first[1]!.text.slice(0, 30));

    const records = await run(
      Buffer.from(longTextRecords.join("\n\n")),
      "text/plain",
    );

    expect(
      longTextRecords.every((record) =>
        records.some((chunk) => chunk.text.includes(record)),
      ),
    ).toBe(true);
  }, 30000);

  it("preserves physical page provenance across long and empty pages", async () => {
    const pages = Array.from({ length: 20 }, (_, page) =>
      Array.from(
        { length: 38 },
        (_, row) => "Page " + (page + 1) + " source fact " + row + ".",
      ),
    );
    pages.splice(1, 0, []);

    const chunks = await run(syntheticPdf(pages), "application/pdf");

    for (const [index, lines] of pages.entries()) {
      for (const line of lines) {
        expect(
          chunks.some(
            (chunk) =>
              chunk.pageStart === index + 1 &&
              chunk.pageEnd === index + 1 &&
              chunk.text.includes(line),
          ),
        ).toBe(true);
      }
    }

    expect(chunks.some((chunk) => chunk.pageStart === 2)).toBe(false);
    expect(
      chunks.every((chunk) => countDocumentTokens(chunk.text) <= 512),
    ).toBe(true);
  }, 30000);

  it.each([Buffer.from("%PDF-1.7\ninvalid"), syntheticPdf([[]])])(
    "rejects malformed and wholly textless PDFs safely",
    async (bytes) => {
      await expect(run(bytes, "application/pdf")).rejects.toMatchObject({
        code: "DOCUMENT_EXTRACTION_FAILED",
      });
    },
  );

  it("rejects permission encryption and accepts an existing scan text layer without OCR", async () => {
    await expect(
      run(
        readFileSync(new URL("./fixtures/copy_protected.pdf", import.meta.url)),
        "application/pdf",
      ),
    ).rejects.toMatchObject({ code: "DOCUMENT_EXTRACTION_FAILED" });

    const chunks = await run(
      readFileSync(new URL("./fixtures/scanned.pdf", import.meta.url)),
      "application/pdf",
    );

    expect(chunks.length).toBeGreaterThan(0);
    expect(
      chunks.every((chunk) => chunk.pageStart === 1 && chunk.pageEnd === 1),
    ).toBe(true);
  });

  it.each([Buffer.from([0xc3, 0x28]), Buffer.from(" \n"), Buffer.alloc(0)])(
    "rejects invalid UTF-8 or empty extraction input",
    async (bytes) => {
      await expect(run(bytes, "text/plain")).rejects.toMatchObject({
        code: "DOCUMENT_EXTRACTION_FAILED",
      });
    },
  );

  it.each([
    "🚀".repeat(700),
    "alpha ".repeat(1400) + "finishes.",
    Array.from(
      { length: 120 },
      (_, index) => "Entry " + index + ": café 東京 🚀 résumé — ready.",
    ).join("\n\n"),
  ])(
    "bounds oversized spans and Unicode without fabricated characters",
    async (text) => {
      const chunks = await run(Buffer.from(text), "text/plain");

      expect(chunks.length).toBeGreaterThan(1);
      expect(
        chunks.every(
          (chunk) =>
            countDocumentTokens(chunk.text) <= 512 &&
            Buffer.from(chunk.text).toString("utf8") === chunk.text &&
            !chunk.text.includes("\uFFFD"),
        ),
      ).toBe(true);
    },
  );

  it("rejects PDF page overflow before extracting page text and always destroys the parser", async () => {
    const { PDFParse } = await loadDocumentLibraries();
    const getText = vi.spyOn(PDFParse.prototype, "getText");
    const destroy = vi.spyOn(PDFParse.prototype, "destroy");

    await expect(
      run(
        syntheticPdf(Array.from({ length: 301 }, () => ["Bounded source."])),
        "application/pdf",
      ),
    ).rejects.toMatchObject({ code: "DOCUMENT_EXTRACTION_FAILED" });
    expect(getText).not.toHaveBeenCalled();
    expect(destroy).toHaveBeenCalledOnce();
  });

  it("rejects chunk overflow without truncation", async () => {
    const previous = env.INGESTION.MAX_DOCUMENT_CHUNKS;
    env.INGESTION.MAX_DOCUMENT_CHUNKS = 1;

    try {
      await expect(
        run(Buffer.from("long content ".repeat(2000)), "text/plain"),
      ).rejects.toMatchObject({ code: "DOCUMENT_EXTRACTION_FAILED" });
    } finally {
      env.INGESTION.MAX_DOCUMENT_CHUNKS = previous;
    }
  });

  it("rejects oversized uploads through the extraction boundary", async () => {
    await expect(
      run(Buffer.alloc(20 * 1024 * 1024 + 1, 32), "text/plain"),
    ).rejects.toMatchObject({ code: "DOCUMENT_EXTRACTION_FAILED" });
  });

  it("rejects extracted-text overflow before splitting", async () => {
    const { PDFParse, RecursiveCharacterTextSplitter } =
      await loadDocumentLibraries();
    vi.spyOn(PDFParse.prototype, "getInfo").mockResolvedValue({
      total: 1,
      info: { EncryptFilterName: null },
    } as Awaited<ReturnType<typeof PDFParse.prototype.getInfo>>);
    vi.spyOn(PDFParse.prototype, "getText").mockResolvedValue({
      total: 1,
      text: "",
      pages: [{ num: 1, text: "a".repeat(20 * 1024 * 1024 + 1) }],
    } as Awaited<ReturnType<typeof PDFParse.prototype.getText>>);
    const split = vi.spyOn(
      RecursiveCharacterTextSplitter.prototype,
      "splitText",
    );

    await expect(
      run(syntheticPdf([["Source."]]), "application/pdf"),
    ).rejects.toMatchObject({ code: "DOCUMENT_EXTRACTION_FAILED" });
    expect(split).not.toHaveBeenCalled();
  });

  it("stops scheduling after cancellation and awaits PDF cleanup", async () => {
    const { PDFParse } = await loadDocumentLibraries();
    const getText = PDFParse.prototype.getText;
    const operation = createOperation(30000);
    const calls = vi
      .spyOn(PDFParse.prototype, "getText")
      .mockImplementation(async function (
        this: InstanceType<typeof PDFParse>,
        params,
      ) {
        const result = await getText.call(this, params);
        operation.abort();

        return result;
      });
    const destroy = vi.spyOn(PDFParse.prototype, "destroy");

    try {
      await expect(
        extractDocument(
          syntheticPdf([["Page one."], ["Page two."]]),
          "application/pdf",
          operation,
        ),
      ).rejects.toMatchObject({ code: "OPERATION_TIMEOUT" });
      expect(calls).toHaveBeenCalledOnce();
      expect(destroy).toHaveBeenCalledOnce();
    } finally {
      operation.dispose();
    }
  });

  it("stops before loading libraries when already cancelled", async () => {
    const operation = createOperation(1000);
    operation.abort();

    try {
      await expect(
        extractDocument(Buffer.from("Synthetic"), "text/plain", operation),
      ).rejects.toMatchObject({ code: "OPERATION_TIMEOUT" });
    } finally {
      operation.dispose();
    }
  });
});

describe("actual byte and metadata validation", () => {
  it("accepts only bounded UTF-8 TXT and sanitizes default basenames", () => {
    expect(
      validateUpload(upload(Buffer.from("Valid 李"), "../report.txt"), {}).name,
    ).toBe("report.txt");
  });
  it.each([
    Buffer.from([0xc3, 0x28]),
    Buffer.from([0, 1, 2]),
    Buffer.from("  \n"),
  ])("rejects invalid UTF-8, binary and empty content", (bytes) => {
    expect(() => validateUpload(upload(bytes), {})).toThrow();
  });
  it.each([
    ["file.exe", "text/plain", Buffer.from("data")],
    ["file.pdf", "text/plain", Buffer.from("data")],
    ["file.pdf", "application/pdf", Buffer.from("data")],
  ])("rejects extension/MIME/structure mismatch %s", (name, mime, bytes) => {
    expect(() => validateUpload(upload(bytes, name, mime), {})).toThrow();
  });
  it("rejects injected metadata and forged upload sizes", () => {
    expect(() =>
      validateUpload(upload(Buffer.from("valid")), { userId: "foreign" }),
    ).toThrow();
    expect(() =>
      validateUpload({ ...upload(Buffer.from("valid")), size: 999 }, {}),
    ).toThrow();
  });
});
