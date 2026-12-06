// Regenerates src/data/commands.json (from the website cheat sheet) and src/data/code.json (from ../snippets).
import { writeFile } from "node:fs/promises";
import { buildSnippets } from "./library.mjs";
import { buildCommands } from "./site.mjs";

for (const [file, data] of [
  ["commands.json", buildCommands()],
  ["code.json", buildSnippets()],
]) {
  await writeFile(new URL(`../src/data/${file}`, import.meta.url), JSON.stringify(data, null, 2) + "\n");
  console.log(`Wrote ${data.length} entries to src/data/${file}`);
}
