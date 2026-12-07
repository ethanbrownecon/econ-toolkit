// Regenerates src/data/commands.json (from the website cheat sheet), src/data/code.json (from ../snippets) and
// src/data/library.json (from ../commands).
import { writeFile } from "node:fs/promises";
import { buildLibrary } from "./commands-lib.mjs";
import { buildSnippets } from "./library.mjs";
import { buildCommands } from "./site.mjs";

for (const [file, data] of [
  ["commands.json", buildCommands()],
  ["code.json", buildSnippets()],
  ["library.json", buildLibrary()],
]) {
  await writeFile(new URL(`../src/data/${file}`, import.meta.url), JSON.stringify(data, null, 2) + "\n");
  console.log(`Wrote ${data.length} entries to src/data/${file}`);
}
