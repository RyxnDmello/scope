import { randomBytes } from "node:crypto";
import { readFile, writeFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../../", import.meta.url);
const targets = [".env", "server/.env", "client/.env"];
for (const target of targets) {
  let exists = false;
  try {
    await access(new URL(target, root));
    exists = true;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (exists)
    throw new Error(
      "Environment files already exist; refusing to overwrite them",
    );
}
const password = randomBytes(24).toString("hex");
const replacements = {
  replace_with_a_unique_local_password: password,
  replace_with_128_hex_characters: randomBytes(64).toString("hex"),
  replace_with_64_hex_characters: randomBytes(32).toString("hex"),
  replace_with_64_other_hex_characters: randomBytes(32).toString("hex"),
};
for (const target of targets) {
  let content = await readFile(new URL(target + ".example", root), "utf8");
  for (const [placeholder, value] of Object.entries(replacements))
    content = content.replaceAll(placeholder, value);
  await writeFile(fileURLToPath(new URL(target, root)), content, {
    flag: "wx",
    mode: 0o600,
  });
}
console.log(
  "Created three private environment files. No services were started.",
);
