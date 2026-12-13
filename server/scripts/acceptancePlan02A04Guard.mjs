import assert from "node:assert/strict";
import { appendFileSync, writeFileSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// No imports of app, stores, provider, private config or historical coordinator.
export const proposedLimits = Object.freeze({
  documentCount: 16,
  documentEmbedding: 32,
  queryCount: 12,
  queryEmbedding: 36,
  contextCount: 24,
  generation: 12,
  http: 132,
  documentChunks: 16,
  inputTokens: 1000000,
  outputTokens: 98304,
  microUsd: 5000000,
});
export const requireApproval = (approval) => {
  assert.equal(approval?.stage, "plan02-a04-stage02");
  assert.equal(
    approval?.authorized,
    true,
    "Fresh explicit Stage 02 approval required",
  );
  assert.equal(approval?.branch, "plan-02");
  assert.match(approval?.sourceSha256 ?? "", /^[a-f0-9]{64}$/);
  assert.equal(approval?.fixtureVersion, "plan02-a04-v1");
  for (const key of [
    "targets",
    "transitions",
    "faults",
    "cleanup",
    "restoration",
    "providerPrivacy",
    "pricing",
  ]) {
    assert.ok(
      typeof approval[key] === "string" && approval[key].trim(),
      "Missing approval: " + key,
    );
  }
  for (const [key, maximum] of Object.entries(proposedLimits)) {
    assert.ok(
      Number.isSafeInteger(approval.limits?.[key]) &&
        approval.limits[key] >= 0 &&
        approval.limits[key] <= maximum,
      "Unapproved ceiling: " + key,
    );
  }
};
export const createJournal = (path, approval) => {
  requireApproval(approval);
  const workspace = fileURLToPath(new URL("../../", import.meta.url));
  const directory = resolve(workspace, ".stage01");
  const target = resolve(workspace, path);
  assert.equal(dirname(target), directory, "Journal must stay in .stage01");
  assert.match(path, /^\.stage01\/plan02-a04-stage02-[a-z0-9-]+\.jsonl$/);
  writeFileSync(target, JSON.stringify({ type: "approval", approval }) + "\n", {
    flag: "wx",
    flush: true,
  });
  const totals = Object.fromEntries(
    Object.keys(approval.limits).map((key) => [key, 0]),
  );
  const append = (event) =>
    appendFileSync(target, JSON.stringify(event) + "\n", { flush: true });
  const intent = (kind, identity) => {
    assert.ok(
      ["user", "session", "project", "file", "revision", "point"].includes(
        kind,
      ),
    );
    assert.ok(identity && typeof identity === "object");
    append({ type: "intent", kind, identity });
  };
  const reserve = (caseId, cost) => {
    assert.match(caseId, /^[A-Z][A-Z0-9-]+$/);
    for (const [key, value] of Object.entries(cost)) {
      assert.ok(
        key in totals && Number.isSafeInteger(value) && value >= 0,
        "Invalid reservation",
      );
      assert.ok(
        totals[key] + value <= approval.limits[key],
        "Budget exhausted: " + key,
      );
    }
    const next = { ...totals };
    for (const [key, value] of Object.entries(cost)) next[key] += value;
    append({ type: "reservation", caseId, cost, totals: next });
    Object.assign(totals, next);
  };
  const dispatch = async (caseId, cost, operation) => {
    assert.equal(
      cost.http,
      1,
      "Each provider dispatch must reserve one HTTP attempt",
    );
    assert.ok(
      cost.inputTokens > 0 && cost.microUsd > 0,
      "Input and cost reservation required",
    );
    const operations = [
      "documentCount",
      "documentEmbedding",
      "queryCount",
      "queryEmbedding",
      "contextCount",
      "generation",
    ];
    assert.equal(
      operations.reduce((total, key) => total + (cost[key] ?? 0), 0),
      1,
      "One typed provider operation required",
    );
    if (cost.generation) {
      assert.equal(
        cost.outputTokens,
        8192,
        "Reserve complete output including thinking",
      );
    }
    reserve(caseId, cost);
    try {
      const result = await operation();
      append({ type: "settled", caseId });
      return result;
    } catch (error) {
      append({ type: "failed-or-unknown", caseId });
      throw error;
    }
  };
  return {
    intent,
    reserve,
    dispatch,
    totals: () => ({ ...totals }),
    events: () =>
      readFileSync(target, "utf8")
        .trim()
        .split("\n")
        .map((line) => JSON.parse(line)),
  };
};
