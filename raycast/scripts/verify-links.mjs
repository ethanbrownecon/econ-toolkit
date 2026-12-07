// Opens every documentation link in the command reference and the package list and reports the broken ones.
//   node scripts/verify-links.mjs [filter]
import { existsSync, readFileSync } from "node:fs";
import { buildLibrary } from "./commands-lib.mjs";

const filter = process.argv[2];
const links = new Map(buildLibrary().map((entry) => [entry.url, entry.id]));
const packageDocs = new URL("../src/data/package-docs.json", import.meta.url);
if (existsSync(packageDocs)) {
  for (const [id, entry] of Object.entries(JSON.parse(readFileSync(packageDocs, "utf8")))) {
    for (const link of entry.links) links.set(link.url, id);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// stata.com turns away rapid requests, so those go one at a time with a pause.
let stataTurn = Promise.resolve();
function check(url) {
  if (!url.includes("stata.com")) return open(url);
  const result = stataTurn.then(() => sleep(2500)).then(() => open(url));
  stataTurn = result;
  return result;
}

async function open(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { "user-agent": "link-check" },
        signal: AbortSignal.timeout(30000),
      });
      const body = await response.text();
      // Stata answers 200 even when it has no such help file.
      if (url.includes("stata.com/help.cgi") && /help for [^<]* not found/.test(body)) return "no such help page";
      if (response.ok) return null;
      // Sites that block scripts still work in a browser; report them apart from missing pages.
      if (response.status === 403) return "blocked (403): check by hand";
      if (attempt >= (response.status === 429 ? 6 : 3)) return `HTTP ${response.status}`;
    } catch (error) {
      if (attempt >= 3) return error.cause?.code ?? error.message;
    }
    await sleep(5000 * attempt);
  }
}

const queue = [...links].filter(([url, id]) => !filter || `${url} ${id}`.includes(filter));
const total = queue.length;
const broken = [];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [url, id] = next;
      const problem = await check(url);
      if (problem) broken.push(`${problem}\t${id}\t${url}`);
    }
  }),
);
console.log(broken.sort().join("\n"));
console.log(`\n${total - broken.length} of ${total} links open`);
process.exit(broken.length ? 1 : 0);
