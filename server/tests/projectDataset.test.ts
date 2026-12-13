import { describe, expect, it } from "vitest";

import extractDocument from "@services/ingestion/extractDocument";
import { createOperation } from "@utils/operation";

import {
  projectDocumentBytes,
  projectDocuments,
  projectDatasetVersion,
} from "./fixtures/projectDataset.ts";

describe("versioned synthetic Project Ask corpus extraction", () => {
  it.each(projectDocuments)(
    "retains exact facts and physical provenance for $key",
    async (document) => {
      const operation = createOperation(30000);
      try {
        const chunks = await extractDocument(
          projectDocumentBytes(document),
          document.mimeType,
          operation,
        );
        const text = chunks.map((chunk) => chunk.text).join("\n");
        for (const line of document.lines) expect(text).toContain(line);
        for (const chunk of chunks) {
          expect(chunk.pageStart).toBe(document.key === "A" ? 1 : null);
          expect(chunk.pageEnd).toBe(document.key === "A" ? 1 : null);
        }
        expect(projectDatasetVersion).toBe("plan02-project-ask-v1");
      } finally {
        operation.dispose();
      }
    },
    30000,
  );
});
