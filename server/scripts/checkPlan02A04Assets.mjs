import assert from "node:assert/strict";
import { mkdirSync, readFileSync, unlinkSync } from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import net from "node:net";
import http from "node:http";
import { syncBuiltinESMExports } from "node:module";

const forbidden = () => {
  throw new Error("Acceptance asset check attempted network/listener");
};
net.Socket.prototype.connect = forbidden;
http.Server.prototype.listen = forbidden;
globalThis.fetch = forbidden;
syncBuiltinESMExports();
const { requireApproval, createJournal, proposedLimits } =
  await import("./acceptancePlan02A04Guard.mjs");
const { definitions, manifest, materialize, semanticCases } =
  await import("./acceptancePlan02A04Fixtures.mjs");
assert.throws(() => requireApproval({}), /approval|stage|undefined/i);
assert.equal(semanticCases.length, 12);
assert.equal(definitions.length, 8);
assert.equal(new Set(manifest().map((entry) => entry.key)).size, 8);
for (const fixture of definitions) {
  const bytes = materialize(fixture);
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    manifest().find((entry) => entry.key === fixture.key).sha256,
  );
  for (const text of fixture.expected)
    assert.ok(fixture.lines.join("\n").includes(text));
  for (const text of fixture.absent ?? [])
    assert.ok(!fixture.lines.join("\n").includes(text));
}
const root = fileURLToPath(new URL("../../", import.meta.url));
const fontDirectory = resolve(root, "client/src/assets/fonts/poppins");
const provenance = JSON.parse(
  readFileSync(resolve(fontDirectory, "provenance.json"), "utf8"),
);
assert.deepEqual(provenance.weights, [400, 500, 600, 700]);
for (const asset of provenance.assets) {
  const bytes = readFileSync(resolve(fontDirectory, asset.name));
  assert.equal(bytes.length, asset.bytes);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), asset.sha256);
}
assert.ok(
  readFileSync(resolve(fontDirectory, "OFL.txt"), "utf8").includes(
    "SIL OPEN FONT LICENSE Version 1.1",
  ),
);
mkdirSync(resolve(root, ".stage01"), { recursive: true });
const path =
  ".stage01/plan02-a04-stage02-local-guard-" + randomUUID() + ".jsonl";
const approval = {
  stage: "plan02-a04-stage02",
  authorized: true,
  branch: "plan-02",
  sourceSha256: "a".repeat(64),
  fixtureVersion: "plan02-a04-v1",
  limits: proposedLimits,
  targets: "Synthetic local guard tests only; no live approval",
  transitions: "none",
  faults: "local callbacks",
  cleanup: "exact local journal",
  restoration: "none",
  providerPrivacy: "no provider",
  pricing: "synthetic reservation units",
};
const journal = createJournal(path, approval);
try {
  assert.throws(() => createJournal(path, approval));
  journal.intent("file", { id: "synthetic-local" });
  await assert.rejects(
    journal.dispatch(
      "Q01",
      {
        generation: 1,
        http: 1,
        inputTokens: 1,
        outputTokens: 8192,
        microUsd: 1,
      },
      async () => {
        throw Error("unknown test outcome");
      },
    ),
  );
  assert.equal(journal.totals().generation, 1);
  let sent = false;
  await assert.rejects(
    journal.dispatch(
      "Q02",
      {
        generation: 1,
        http: 1,
        inputTokens: 1,
        outputTokens: 8192,
        microUsd: 5000000,
      },
      async () => {
        sent = true;
      },
    ),
  );
  assert.equal(sent, false);
  assert.equal(
    journal.events().filter((event) => event.type === "reservation").length,
    1,
  );
  assert.ok(
    journal.events().some((event) => event.type === "failed-or-unknown"),
  );
  assert.ok(
    readFileSync(resolve(root, path), "utf8").includes("synthetic-local"),
  );
} finally {
  unlinkSync(resolve(root, path));
}
console.log(
  "PASS import guards, eight frozen fixtures/twelve semantic cases, pre-write intents, durable pre-dispatch caps and no-refund unknown outcome",
);
