import { readFileSync, mkdtempSync, watch, readdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { syncBuiltinESMExports } from "node:module";
import net from "node:net";
import http from "node:http";

// Public/synthetic fixtures only; all persistence and provider boundaries stay unused.
await import("../tests/setup.ts");
let networkAttempts = 0;
const forbidden = () => {
  networkAttempts++;
  throw new Error("Network and listeners are disabled during qualification");
};
net.Socket.prototype.connect = forbidden;
http.Server.prototype.listen = forbidden;
globalThis.fetch = forbidden;
syncBuiltinESMExports();

const runtime = mkdtempSync(join(tmpdir(), "scope-document-qualification-"));
const priorTemp = process.env.TEMP;
const priorTmp = process.env.TMP;
process.env.TEMP = runtime;
process.env.TMP = runtime;
const fileEvents = [];
const watcher = watch(runtime, { recursive: true }, (event, file) => {
  fileEvents.push({ event, file: String(file) });
});

try {
  const { default: extractDocument } =
    await import("../src/services/ingestion/extractDocument.ts");
  const { countDocumentTokens } =
    await import("../src/config/document.config.ts");
  const { createOperation } = await import("../src/utils/operation.ts");
  const { qualificationFixtures } =
    await import("../tests/fixtures/extraction.ts");
  const sources = JSON.parse(
    readFileSync(
      new URL("../tests/fixtures/sources.json", import.meta.url),
      "utf8",
    ),
  );

  for (const source of sources) {
    const bytes = readFileSync(
      new URL("../tests/fixtures/" + source.name, import.meta.url),
    );

    if (createHash("sha256").update(bytes).digest("hex") !== source.sha256) {
      throw new Error("Public fixture integrity failed");
    }
  }

  let passed = true;
  let retainedFacts = 0;
  let totalFacts = 0;

  for (const fixture of qualificationFixtures) {
    const operation = createOperation(30000);
    const started = performance.now();
    const checksum = createHash("sha256").update(fixture.bytes).digest("hex");

    try {
      const chunks = await extractDocument(
        fixture.bytes,
        fixture.mimeType,
        operation,
      );
      const facts = fixture.facts.map((fact) => ({
        description: fact.description,
        found: chunks.some(
          (chunk) =>
            chunk.pageStart === fact.page &&
            chunk.pageEnd === fact.page &&
            fact.pattern.test(chunk.text),
        ),
      }));
      const retained = facts.filter((fact) => fact.found).length;
      const tokens = chunks.map((chunk) => countDocumentTokens(chunk.text));
      const valid =
        retained >= fixture.minimumFacts &&
        chunks.every(
          (chunk, index) =>
            chunk.chunkIndex === index &&
            Buffer.from(chunk.text).toString("utf8") === chunk.text,
        ) &&
        tokens.every((count) => count > 0 && count <= 512) &&
        checksum === createHash("sha256").update(fixture.bytes).digest("hex");
      passed &&= valid;
      retainedFacts += retained;
      totalFacts += facts.length;
      console.info(
        JSON.stringify({
          fixture: fixture.name,
          retained,
          total: facts.length,
          chunks: chunks.length,
          maxTokens: Math.max(...tokens),
          pages: [...new Set(chunks.map((chunk) => chunk.pageStart))],
          missingFacts: facts
            .filter((fact) => !fact.found)
            .map((fact) => fact.description),
          milliseconds: Math.round(performance.now() - started),
          passed: valid,
        }),
      );
    } catch (error) {
      passed = false;
      console.error(
        JSON.stringify({
          fixture: fixture.name,
          code: error.code ?? "QUALIFICATION_FAILED",
        }),
      );
    } finally {
      operation.dispose();
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 100));
  const remainingFiles = readdirSync(runtime);
  passed &&=
    networkAttempts === 0 &&
    fileEvents.length === 0 &&
    remainingFiles.length === 0;
  console.info(
    JSON.stringify({
      retainedFacts,
      totalFacts,
      networkAttempts,
      temporaryFileEvents: fileEvents.length,
      remainingFiles: remainingFiles.length,
      node: process.version,
      passed,
      limitation:
        "Small exploratory sample; numerical defects and missing table headers remain accepted limitations.",
    }),
  );
  process.exitCode = passed ? 0 : 1;
} finally {
  watcher.close();
  if (priorTemp === undefined) delete process.env.TEMP;
  else process.env.TEMP = priorTemp;
  if (priorTmp === undefined) delete process.env.TMP;
  else process.env.TMP = priorTmp;
  rmSync(runtime, { recursive: true, force: true });
}
