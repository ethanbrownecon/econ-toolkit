// The user's own snippets: how they are stored, shown and shared. No Raycast imports, so the tests can load it.

export type Kind = "stata" | "r" | "python" | "latex";

export const kindNames: Record<Kind, string> = { stata: "Stata", r: "R", python: "Python", latex: "LaTeX" };

export type MySnippet = { id: string; title: string; kind: Kind; keywords: string; code: string };

// One storage item per snippet, so a damaged entry cannot take the others with it.
export const storagePrefix = "my-snippet:";

export function readSaved(items: Record<string, unknown>): MySnippet[] {
  const saved: MySnippet[] = [];
  for (const [key, value] of Object.entries(items)) {
    if (!key.startsWith(storagePrefix)) continue;
    try {
      const entry = JSON.parse(String(value)) as MySnippet;
      if (entry.id && entry.title && entry.code && Object.hasOwn(kindNames, entry.kind)) saved.push(entry);
    } catch {
      // Leave an unreadable entry in storage rather than delete the user's text.
    }
  }
  return saved.sort((a, b) => a.title.localeCompare(b.title));
}

/** A Markdown code block that still works when the code itself contains backticks. */
export function fence(code: string, language: string): string {
  const longest = Math.max(2, ...(code.match(/`+/g) ?? []).map((run) => run.length));
  const marks = "`".repeat(longest + 1);
  return `${marks}${language}\n${code}\n${marks}`;
}

const newIssue = "https://github.com/ethanbrownecon/econ-toolkit/issues/new";
// GitHub refuses very long addresses.
const longestUrl = 7000;

/** A pre-filled GitHub issue. When the snippet is too long for the address, `fits` is false: paste `body` instead. */
export function shareIssue(snippet: MySnippet): { url: string; body: string; fits: boolean } {
  const body = [
    `**Type:** ${kindNames[snippet.kind]}`,
    `**Keywords:** ${snippet.keywords}`,
    fence(snippet.code, snippet.kind),
    "I agree that this may be added to Econ Toolkit under its MIT license.",
  ].join("\n\n");
  const address = (text: string) =>
    `${newIssue}?${new URLSearchParams({ title: `Snippet: ${snippet.title}`, body: text })}`;
  const url = address(body);
  if (url.length <= longestUrl) return { url, body, fits: true };
  return { url: address("Paste your snippet here. It is on your clipboard."), body, fits: false };
}
