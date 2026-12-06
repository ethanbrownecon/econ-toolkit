// Reads the general code snippet library in ../snippets.
import { readdirSync, readFileSync } from "node:fs";

const FOLDER = new URL("../snippets/", import.meta.url);

export function parseLibrary(markdown, file) {
  const [, category] = /^# (.+)$/m.exec(markdown) ?? [];
  if (!category) throw new Error(`${file}: missing "# Category" line`);
  return markdown
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const title = section.slice(0, section.indexOf("\n")).trim();
      const keywords = /^keywords: (.+)$/m.exec(section)?.[1].split(" ") ?? [];
      const code = {};
      for (const [, language, body] of section.matchAll(/^```(\w+)\n([\s\S]*?)^```$/gm)) {
        if (!["stata", "r", "python"].includes(language)) throw new Error(`${file}: "${title}" has ${language} code`);
        if (code[language]) throw new Error(`${file}: "${title}" has two ${language} blocks`);
        code[language] = body.trimEnd();
      }
      if (Object.keys(code).length === 0) throw new Error(`${file}: "${title}" has no code`);
      return { id: `${file.replace(/\.md$/, "")}:${title}`, title, category, keywords, code };
    });
}

export const buildSnippets = () =>
  readdirSync(FOLDER)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .flatMap((file) => parseLibrary(readFileSync(new URL(file, FOLDER), "utf8"), file));
