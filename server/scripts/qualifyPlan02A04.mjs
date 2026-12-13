import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import net from "node:net";
import http from "node:http";
import { syncBuiltinESMExports } from "node:module";

await import("../tests/setup.ts");
const forbidden = () => {
  throw new Error("A04 fixture qualification forbids network/listeners");
};
net.Socket.prototype.connect = forbidden;
http.Server.prototype.listen = forbidden;
globalThis.fetch = forbidden;
syncBuiltinESMExports();
const { definitions, materialize, manifest } =
  await import("./acceptancePlan02A04Fixtures.mjs");
const { default: extractDocument } =
  await import("../src/services/ingestion/extractDocument.ts");
const { createOperation } = await import("../src/utils/operation.ts");
const { countDocumentTokens } =
  await import("../src/config/document.config.ts");
const results = [];
for (const definition of definitions) {
  const operation = createOperation(30000);
  try {
    const chunks = await extractDocument(
      materialize(definition),
      definition.format === "pdf" ? "application/pdf" : "text/plain",
      operation,
    );
    const text = chunks.map((chunk) => chunk.text).join("\n");
    for (const expected of definition.expected)
      assert.ok(text.includes(expected), definition.key + ": " + expected);
    for (const absent of definition.absent ?? [])
      assert.ok(!text.includes(absent));
    assert.ok(
      chunks.every(
        (chunk) =>
          chunk.pageStart === definition.page &&
          chunk.pageEnd === definition.page,
      ),
    );
    results.push({
      key: definition.key,
      chunks: chunks.length,
      localTokens: chunks.reduce(
        (total, chunk) => total + countDocumentTokens(chunk.text),
        0,
      ),
      page: definition.page,
    });
  } finally {
    operation.dispose();
  }
}
writeFileSync(
  new URL("../../.stage01/plan02-a04-stage01-fixtures.json", import.meta.url),
  JSON.stringify(
    { version: "plan02-a04-v1", manifest: manifest(), extraction: results },
    null,
    2,
  ) + "\n",
);
console.log(
  "PASS all eight A04 PDF/TXT fixtures: exact facts, exclusions, provenance and offline token sizing",
);
