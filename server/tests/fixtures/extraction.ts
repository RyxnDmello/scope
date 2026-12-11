import { readFileSync } from "node:fs";

import type { FileMimeType } from "@models/file.model";

import { syntheticPdf } from "./pdf.ts";

/** Describes one independently sampled source fact and its physical page. */
interface SourceFact {
  description: string;
  pattern: RegExp;
  page: number | null;
}

/** Reuses the public and synthetic corpus from the disposable qualification. */
interface ExtractionFixture {
  name: string;
  bytes: Buffer;
  mimeType: FileMimeType;
  facts: SourceFact[];
  minimumFacts: number;
}

export const longTextRecords = Array.from(
  { length: 800 },
  (_, index) =>
    `Record ${String(index + 1).padStart(4, "0")}: warehouse zone Z${index + 1} stores ${1000 + index} blue crates.`,
);

export const qualificationFixtures: ExtractionFixture[] = [
  {
    name: "Scientific table PDF",
    bytes: readFileSync(new URL("./table_document.pdf", import.meta.url)),
    mimeType: "application/pdf",
    minimumFacts: 3,
    facts: [
      {
        description: "0 g corrosion rate",
        pattern: /0\s+0\.0335[^\n]+24\.0910\s+2\.8163/,
        page: 1,
      },
      {
        description: "2 g polarization resistance",
        pattern: /2\s+1\.9460[^\n]+121\.440\s+1\.5054/,
        page: 1,
      },
      {
        description: "10 g corrosion rate",
        pattern: /10\s+0\.0382[^\n]+246\.080\s+0\.0919/,
        page: 1,
      },
      {
        description: "0 g negative Ecorr (known extraction limitation)",
        pattern: /0\s+0\.0335\s+0\.0409\s+-0\.9393/,
        page: 1,
      },
    ],
  },
  {
    name: "Clinical table PDF",
    bytes: readFileSync(new URL("./table_curves.pdf", import.meta.url)),
    mimeType: "application/pdf",
    minimumFacts: 4,
    facts: [
      {
        description: "Anaemia across three groups",
        pattern: /Anaemia\s+Common\s+Common\s+Common/i,
        page: 1,
      },
      {
        description: "Thrombocytopenia across three groups",
        pattern: /Thrombocytopenia\s+Uncommon\s+Uncommon\s+Common/i,
        page: 1,
      },
      {
        description: "Haemoptysis across three groups",
        pattern: /Haemoptysis\s+Rare\s+Uncommon\s+Uncommon/i,
        page: 1,
      },
      {
        description: "Intra-abdominal haemorrhage across three groups",
        pattern:
          /Intra-abdominal\s+haemorrhage\s+Not\s+known\s+Uncommon\s+Not\s+known/i,
        page: 1,
      },
    ],
  },
  {
    name: "Synthetic two-page PDF",
    bytes: syntheticPdf([
      [
        "OPERATIONS HANDBOOK",
        "The support window is 09:00 to 17:00 UTC.",
        "The incident hotline is extension 428.",
      ],
      [
        "EXPENSE POLICY",
        "The meal allowance is 35 USD per day.",
        "Receipts must be submitted within 14 days.",
      ],
    ]),
    mimeType: "application/pdf",
    minimumFacts: 4,
    facts: [
      { description: "support window", pattern: /09:00 to 17:00 UTC/, page: 1 },
      { description: "hotline", pattern: /extension 428/, page: 1 },
      { description: "meal allowance", pattern: /35 USD per day/, page: 2 },
      { description: "receipt deadline", pattern: /within 14 days/, page: 2 },
    ],
  },
  {
    name: "Unicode TXT",
    bytes: Buffer.from(
      "The café opens at 08:30.\n\n東京 office code is JP-42.\n\n" +
        "The launch icon is 🚀 and the status is ready.\n\n" +
        "Résumé review closes on Friday.",
    ),
    mimeType: "text/plain",
    minimumFacts: 4,
    facts: [
      { description: "café", pattern: /café opens at 08:30/, page: null },
      {
        description: "Japanese location",
        pattern: /東京 office code is JP-42/,
        page: null,
      },
      {
        description: "emoji",
        pattern: /🚀 and the status is ready/,
        page: null,
      },
      {
        description: "accented résumé",
        pattern: /Résumé review closes on Friday/,
        page: null,
      },
    ],
  },
  {
    name: "Long TXT (800 records)",
    bytes: Buffer.from(longTextRecords.join("\n\n")),
    mimeType: "text/plain",
    minimumFacts: 4,
    facts: [1, 200, 400, 800].map((record) => ({
      description: `record ${record}`,
      pattern: new RegExp(
        `Record ${String(record).padStart(4, "0")}: warehouse zone Z${record} stores ${999 + record} blue crates\\.`,
      ),
      page: null,
    })),
  },
];
