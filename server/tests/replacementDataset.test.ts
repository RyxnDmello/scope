import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import extractDocument from "@services/ingestion/extractDocument";

import { createOperation } from "@utils/operation";

import {
  replacementDatasetVersion,
  replacementDocuments,
  replacementBytes,
  replacementCases,
} from "./fixtures/replacementDataset.ts";

const hashes: Record<string, string> = {
  S1: "df6f3baee4179464972b90a6f76a1d2cb266d22c7e402e310c552bfad0dc93dd",
  S2: "6295a59f52f2baadf0430b2337b7b3b327cac0628399863f0792b53ff6405784",
  M1: "00265417ddfeae2e542f53882066f0f018e66e00c2dad0383fbb5647bbdd083a",
  M2: "df2e4412f880d69c603b0ae20e0a9f434452a1443791c6d49155fef06d88857a",
  B: "3cc4452096de11ed46258f21c599a12b301d66cc61ce75c18c33be0d214122f4",
};

describe("frozen replacement corpus and parser qualification", () => {
  it.each(replacementDocuments)(
    "retains exact facts and physical provenance for $key",
    async (document) => {
      const operation = createOperation(30000);

      try {
        const bytes = replacementBytes(document);
        const chunks = await extractDocument(
          bytes,
          document.mimeType,
          operation,
        );
        const text = chunks.map((chunk) => chunk.text).join("\n");

        for (const line of document.lines) {
          expect(text).toContain(line);
        }

        for (const chunk of chunks) {
          expect(chunk.pageStart).toBe(
            document.mimeType === "application/pdf" ? 1 : null,
          );
          expect(chunk.pageEnd).toBe(
            document.mimeType === "application/pdf" ? 1 : null,
          );
        }

        expect(replacementBytes(document)).toEqual(bytes);
        expect(createHash("sha256").update(bytes).digest("hex")).toBe(
          hashes[document.key],
        );
      } finally {
        operation.dispose();
      }
    },
    30000,
  );

  it("fixes version, Q13-Q16 support map and old-only absence", () => {
    expect(replacementDatasetVersion).toBe("plan02-replacement-v1");
    expect(replacementCases.map((test) => test.id)).toEqual([
      "Q13-S-before",
      "Q13-S-after",
      "Q13-M-before",
      "Q13-M-after",
      "Q13-project-before",
      "Q13-project-after",
      "Q13-old-only",
      "Q14",
      "Q15",
      "Q16",
    ]);
    expect(
      replacementBytes(replacementDocuments[1]).includes(Buffer.from("COPPER")),
    ).toBe(false);
    expect(
      replacementBytes(replacementDocuments[3]).includes(Buffer.from("AMBER")),
    ).toBe(false);
  });
});
