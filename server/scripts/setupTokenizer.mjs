import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

// Public asset setup only. Never receives or transmits document contents.
const revision = "7956d98f2a83b2751a98ea7136fdf7fe6cf54e69";
const checksum =
  "43a3ad4618a6a938f8c2614154ea10c31ad53a62d5683ae0b0e6133575cef07e";
const root = new URL(
  "../.cache/tokenizers/hub/models--Xenova--gpt-4o/",
  import.meta.url,
);
const snapshot = new URL("snapshots/" + revision + "/", root);
const response = await fetch(
  "https://huggingface.co/Xenova/gpt-4o/resolve/" +
    revision +
    "/tokenizer.json",
  { signal: AbortSignal.timeout(30000) },
);
if (!response.ok) {
  throw new Error("Public tokenizer download failed");
}
const bytes = Buffer.from(await response.arrayBuffer());
if (createHash("sha256").update(bytes).digest("hex") !== checksum) {
  throw new Error("Tokenizer checksum mismatch");
}
await mkdir(snapshot, { recursive: true });
await mkdir(new URL("refs/", root), { recursive: true });
await writeFile(new URL("tokenizer.json", snapshot), bytes);
await writeFile(new URL("refs/main", root), revision);
console.info("Pinned public tokenizer ready; no documents processed");
