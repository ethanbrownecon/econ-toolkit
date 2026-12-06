// Regenerates src/data/jel.json from the American Economic Association's classification tree.
import { writeFile } from "node:fs/promises";

const SOURCE = "https://www.aeaweb.org/econlit/classificationTree.xml";
const ENTITIES = { "&bull;": "•", "&ndash;": "–", "&amp;": "&" };

const response = await fetch(SOURCE);
if (!response.ok) throw new Error(`Download failed: HTTP ${response.status}`);
const xml = await response.text();

const codes = [];
const pattern = /<code>([^<]+)<\/code>\s*<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/g;
for (const [, code, raw] of xml.matchAll(pattern)) {
  const name = raw
    .replace(/&\w+;/g, (entity) => {
      if (!(entity in ENTITIES)) throw new Error(`Unknown entity ${entity} in ${code}`);
      return ENTITIES[entity];
    })
    .replace(/\s+/g, " ")
    .trim();
  codes.push({ code: code.trim(), name });
}

if (codes.length < 900) throw new Error(`Only ${codes.length} codes parsed; the source format may have changed`);
await writeFile(new URL("../src/data/jel.json", import.meta.url), JSON.stringify(codes, null, 1) + "\n");
console.log(`Wrote ${codes.length} codes`);
