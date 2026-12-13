import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

import { Tokenizer } from "@huggingface/tokenizers";

export const TOKENIZER_REVISION = "7956d98f2a83b2751a98ea7136fdf7fe6cf54e69";

export const TOKENIZER_SHA256 =
  "43a3ad4618a6a938f8c2614154ea10c31ad53a62d5683ae0b0e6133575cef07e";

export const TOKENIZER_HOME = fileURLToPath(
  new URL("../../.cache/tokenizers/", import.meta.url),
);

export const TOKENIZER_SNAPSHOT = resolve(
  TOKENIZER_HOME,
  "hub/models--Xenova--gpt-4o/snapshots",
  TOKENIZER_REVISION,
);

let tokenizer: Tokenizer | undefined;

/**
 * Loads the checksum-verified public tokenizer without downloading assets.
 *
 * @returns The pinned local o200k_base tokenizer.
 * @throws An error when explicit tokenizer setup or artifact integrity fails.
 */
const loadTokenizer = () => {
  if (!tokenizer) {
    const bytes = readFileSync(resolve(TOKENIZER_SNAPSHOT, "tokenizer.json"));

    const revision = readFileSync(
      resolve(TOKENIZER_HOME, "hub/models--Xenova--gpt-4o/refs/main"),
      "utf8",
    ).trim();

    if (
      revision !== TOKENIZER_REVISION ||
      createHash("sha256").update(bytes).digest("hex") !== TOKENIZER_SHA256
    ) {
      throw new Error("Qualified tokenizer artifact and revision required");
    }

    tokenizer = new Tokenizer(JSON.parse(bytes.toString("utf8")), {});
  }

  return tokenizer;
};

/**
 * Loads the approved parser, splitter and local tokenizer on explicit invocation.
 *
 * No parser loading, file access or download occurs on module import.
 *
 * @returns Public library constructors and the verified local tokenizer.
 * @throws An error when an installed library or tokenizer is unavailable.
 */
export const loadDocumentLibraries = async () => {
  const tokenizer = loadTokenizer();
  const [{ PDFParse }, { RecursiveCharacterTextSplitter }] = await Promise.all([
    import("pdf-parse"),
    import("@langchain/textsplitters"),
  ]);

  return {
    PDFParse,
    RecursiveCharacterTextSplitter,
    tokenizer,
  };
};

/**
 * Counts complete final chunk text with the pinned local o200k_base artifact.
 *
 * @param text - The exact text intended for indexing.
 * @returns Local sizing tokens, independent of Gemini provider counts.
 * @throws An error when the pinned tokenizer is unavailable or invalid.
 */
export const countDocumentTokens = (text: string) =>
  loadTokenizer().encode(text, {
    add_special_tokens: false,
  }).ids.length;
