import { describe, expect, it } from "vitest";

import resolveCitations from "@services/rag/resolveCitations";

import { citation } from "./fixtures/rag.ts";

describe("trusted citations independent of transport", () => {
  it("uses complete source DTOs in first-use order and ignores normal Markdown", () => {
    const second = {
      ...citation,
      sourceId: "S2",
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
    const second = { ...citation, sourceId: "S2" };
    const sources = [citation, second];

    expect(() =>
      resolveCitations("The last value is 0.0919 [S1, S2].", sources),
    ).toThrow("validated");
    expect(
      resolveCitations("The last value is 0.0919 [S1][S2].", sources).citations,
    ).toEqual(sources);
  });
});
