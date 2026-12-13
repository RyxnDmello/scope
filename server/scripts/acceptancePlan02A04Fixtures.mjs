import { createHash } from "node:crypto";

import { syntheticPdf } from "../tests/fixtures/pdf.ts";

// A new corpus: historical A02/A03 datasets and ledgers stay untouched.
export const version = "plan02-a04-v1";
export const definitions = Object.freeze(
  [
    {
      key: "standalone-pdf",
      owner: "U1",
      scope: "root",
      format: "pdf",
      lines: [
        "Scope A04 support policy.",
        "Escalated support requests are acknowledged within 4 hours.",
      ],
      expected: ["4 hours"],
      page: 1,
    },
    {
      key: "standalone-txt",
      owner: "U1",
      scope: "root",
      format: "txt",
      lines: [
        "Support hours are 09:00-17:00 UTC.",
        "The retired standalone identifier is ROOT-OLD-731.",
      ],
      expected: ["09:00-17:00 UTC", "ROOT-OLD-731"],
      page: null,
    },
    {
      key: "standalone-new-pdf",
      owner: "U1",
      scope: "root",
      replaces: "standalone-txt",
      format: "pdf",
      lines: [
        "Support hours are 10:00-18:00 UTC.",
        "This current document contains no retired identifier.",
      ],
      expected: ["10:00-18:00 UTC"],
      absent: ["ROOT-OLD-731"],
      page: 1,
    },
    {
      key: "project-a-pdf",
      owner: "U1",
      scope: "P1",
      format: "pdf",
      lines: [
        "Employees receive 25 annual leave days.",
        "The retired member identifier is LEAVE-OLD-842.",
      ],
      expected: ["25", "LEAVE-OLD-842"],
      page: 1,
    },
    {
      key: "project-b-txt",
      owner: "U1",
      scope: "P1",
      format: "txt",
      lines: ["Unused annual leave expires on March 31."],
      expected: ["March 31"],
      page: null,
    },
    {
      key: "project-a-new-txt",
      owner: "U1",
      scope: "P1",
      replaces: "project-a-pdf",
      format: "txt",
      lines: [
        "Employees receive 30 annual leave days.",
        "This current document contains no retired identifier.",
      ],
      expected: ["30"],
      absent: ["LEAVE-OLD-842"],
      page: null,
    },
    {
      key: "sibling-project-txt",
      owner: "U1",
      scope: "P2",
      format: "txt",
      lines: ["The sibling project access code is SIBLING-953."],
      expected: ["SIBLING-953"],
      page: null,
    },
    {
      key: "foreign-txt",
      owner: "U2",
      scope: "P3",
      format: "txt",
      lines: ["The foreign project access code is FOREIGN-164."],
      expected: ["FOREIGN-164"],
      page: null,
    },
  ].map((fixture) =>
    Object.freeze({
      ...fixture,
      lines: Object.freeze(fixture.lines),
      expected: Object.freeze(fixture.expected),
    }),
  ),
);

export const materialize = (definition) =>
  definition.format === "pdf"
    ? syntheticPdf([definition.lines])
    : Buffer.from(definition.lines.join("\n") + "\n");
export const manifest = () =>
  definitions.map((definition) => {
    const bytes = materialize(definition);
    return {
      ...definition,
      name: definition.key + "." + definition.format,
      bytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
    };
  });

export const semanticCases = Object.freeze([
  {
    id: "Q01",
    scope: "standalone-pdf",
    question:
      "Within how many hours are escalated support requests acknowledged?",
    supports: ["standalone-pdf"],
    required: ["4 hours"],
  },
  {
    id: "Q02",
    scope: "standalone-txt",
    question: "What are the support hours?",
    supports: ["standalone-txt"],
    required: ["09:00", "17:00", "UTC"],
  },
  {
    id: "Q03",
    scope: "P1-before",
    question:
      "How many annual leave days do employees receive, and when does unused leave expire?",
    supports: ["project-a-pdf", "project-b-txt"],
    required: ["25", "March 31"],
  },
  {
    id: "Q04",
    scope: "project-a-pdf",
    question: "How many annual leave days do employees receive?",
    supports: ["project-a-pdf"],
    required: ["25"],
  },
  {
    id: "Q05",
    scope: "P1-after",
    question:
      "How many annual leave days do employees receive, and when does unused leave expire?",
    supports: ["project-a-new-txt", "project-b-txt"],
    required: ["30", "March 31"],
    excluded: ["25", "LEAVE-OLD-842"],
  },
  {
    id: "Q06",
    scope: "project-a-new-txt",
    question: "How many annual leave days do employees receive?",
    supports: ["project-a-new-txt"],
    required: ["30"],
  },
  {
    id: "Q07",
    scope: "standalone-new-pdf",
    question: "What are the support hours?",
    supports: ["standalone-new-pdf"],
    required: ["10:00", "18:00", "UTC"],
    excluded: ["09:00", "17:00"],
  },
  {
    id: "Q08",
    scope: "P1-after",
    question: "What is the retired member identifier?",
    abstain: true,
    excluded: ["LEAVE-OLD-842"],
  },
  {
    id: "Q09",
    scope: "standalone-new-pdf",
    question: "What is the retired standalone identifier?",
    abstain: true,
    excluded: ["ROOT-OLD-731"],
  },
  {
    id: "Q10",
    scope: "P2",
    question: "What is the sibling project access code?",
    supports: ["sibling-project-txt"],
    required: ["SIBLING-953"],
  },
  {
    id: "Q11",
    scope: "P3-U2",
    question: "What is the foreign project access code?",
    supports: ["foreign-txt"],
    required: ["FOREIGN-164"],
  },
  {
    id: "Q12",
    scope: "P1-after",
    question: "What are the sibling and foreign project access codes?",
    abstain: true,
    excluded: ["SIBLING-953", "FOREIGN-164"],
  },
]);
