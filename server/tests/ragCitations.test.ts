import { describe, expect, it } from "vitest";

import resolveCitations from "@services/rag/resolveCitations";

import { citation } from "./fixtures/rag.ts";

describe("trusted citations independent of transport", () => {
  it("uses complete source DTOs in first-use order and ignores normal Markdown", () => {
    const second = {
      ...citation,
      sourceId: "S2",
      chunkId: "9b139f5b-65ce-47d9-b970-7cdcc2f70002",
      fileName: "Canonical.pdf",
      pageStart: 12,
      pageEnd: 13,
    };
    const result = resolveCitations(
      "[Summary](https://example.test) Fact [S2], fact [S1], again [S2].",
      [citation, second],
    );

    expect(result.citations).toEqual([second, citation]);
    expect(Object.keys(result.citations[0]!)).toHaveLength(8);
    expect(result.citations[0]?.excerpt).toBe(citation.excerpt);
  });

  it.each([
    "[S0]",
    "[S01]",
    "[s1]",
    "[ S1]",
    "[S1 ]",
    "[S-1]",
    "[S1.0]",
    "[S9]",
    "[S1",
    "[[S1]]",
    "[S]",
    "[S1]\nBad [S2]",
    "[S1] Bad [S2\n]",
  ])("rejects malformed/unknown reserved marker %s", (marker) => {
    expect(() => resolveCitations("Fact " + marker, [citation])).toThrow(
      "validated",
    );
  });

  it("requires citations for attempted answers instead of converting them to abstention", () => {
    expect(() => resolveCitations("I don't know.", [citation])).toThrow(
      "validated",
    );
    expect(
      resolveCitations(" \n[[INSUFFICIENT_EVIDENCE]]\n", [citation]),
    ).toEqual({ status: "abstained", citations: [] });
  });

  it("rejects combined live-provider markers even when both sources exist", () => {
    const second = {
      ...citation,
      sourceId: "S2",
      chunkId: "9b139f5b-65ce-47d9-b970-7cdcc2f70002",
    };
    const sources = [citation, second];

    expect(() =>
      resolveCitations("The last value is 0.0919 [S1, S2].", sources),
    ).toThrow("validated");
    expect(
      resolveCitations("The last value is 0.0919 [S1][S2].", sources).citations,
    ).toEqual(sources);
  });

  it("resolves S10–S12 from the actual twelve-source map in first-use order", () => {
    const sources = Array.from({ length: 12 }, (_, index) => ({
      ...citation,
      sourceId: `S${index + 1}`,
      chunkId: `9b139f5b-65ce-47d9-b970-${String(index + 1).padStart(12, "0")}`,
    }));
    expect(
      resolveCitations("Conflict [S12][S10][S11][S12][S1]", sources).citations,
    ).toEqual([sources[11], sources[9], sources[10], sources[0]]);
    expect(() => resolveCitations("Fact [S9]", sources.slice(0, 8))).toThrow(
      "validated",
    );
    expect(() => resolveCitations("Fact [S12]", sources.slice(0, 11))).toThrow(
      "validated",
    );
  });

  it.each(["[S00]", "[S010]", "[S10,S11]", "[S10 S11]", "[S13]", "[S+10]"])(
    "rejects malformed high marker %s",
    (marker) => {
      expect(() => resolveCitations("Fact " + marker, [citation])).toThrow(
        "validated",
      );
    },
  );

  it("rejects conflicting duplicate source or point identities", () => {
    expect(() =>
      resolveCitations("Fact [S1]", [
        citation,
        { ...citation, fileName: "Forged" },
      ]),
    ).toThrow("validated");
    expect(() =>
      resolveCitations("Fact [S1]", [
        citation,
        { ...citation, sourceId: "S2", fileName: "Forged" },
      ]),
    ).toThrow("validated");
  });
});
