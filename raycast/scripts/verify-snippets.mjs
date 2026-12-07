// Runs every code snippet on made-up data, one fresh process per snippet and language.
//   node scripts/verify-snippets.mjs [stata|r|python] [title filter]
//   node scripts/verify-snippets.mjs --commands [stata|r|python] [name filter]   (the command reference)
// Needs the packages the snippets use. Override the programs with RSCRIPT and PYTHON.
// Stata runs through its own engine (pystata), so the Stata application never opens: set STATA_DIR and
// STATA_EDITION (be, se or mp) if yours differ.
// STATA_PLUS and R_LIBS can point at separate package folders.
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLibrary } from "./commands-lib.mjs";
import { buildSnippets } from "./library.mjs";

const PROGRAMS = {
  r: process.env.RSCRIPT ?? "Rscript",
  python: process.env.PYTHON ?? "python3",
};
const RUN_STATA = fileURLToPath(new URL("run-stata.py", import.meta.url));
const args = process.argv.slice(2);
const commands = args[0] === "--commands";
const [only, filter] = args.slice(commands ? 1 : 0);

// A small seeded generator, so every run uses the same data.
let state = 12345;
const uniform = () => ((state = (state * 48271) % 2147483647) - 0.5) / 2147483647;
const normal = () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform());
const poisson = (mean) => {
  let k = 0;
  for (let p = Math.exp(-mean), sum = p, u = uniform(); u > sum; sum += p) p *= mean / ++k;
  return k;
};
const csv = (rows) => [Object.keys(rows[0]).join(","), ...rows.map((row) => Object.values(row).join(","))].join("\n");

const effects = Array.from({ length: 200 }, normal);
const panel = [];
for (let id = 1; id <= 200; id++) {
  for (let year = 2001; year <= 2010; year++) {
    const [x1, x2, x3, z, z2, u] = [normal(), normal(), normal(), normal(), normal(), normal()];
    const d = 0.8 * z + 0.5 * z2 + 0.3 * x1 + 0.4 * u + normal() > 0 ? 1 : 0;
    const first_treat = [0, 2005, 2008][id % 3];
    const score = 2 * uniform() - 1;
    const treatedNow = first_treat > 0 && year >= first_treat ? 1 : 0;
    const y = 1 + 0.5 * x1 + 0.3 * x2 + 0.2 * x3 + 0.4 * d + 0.3 * treatedNow + effects[id - 1] + 0.5 * u + normal();
    const selected = 0.5 + 0.5 * z + 0.3 * x1 + normal() > 0 ? 1 : 0;
    panel.push({
      id,
      year,
      g: ((id - 1) % 20) + 1,
      y,
      x1,
      x2,
      x3,
      z,
      z2,
      d,
      w: Math.exp(0.3 * normal()),
      b: 0.5 * x1 + normal() > 0 ? 1 : 0,
      count: poisson(Math.exp(0.3 * x1 + 0.5 * normal())),
      ord: 1 + (x1 + normal() > -0.5) + (x1 + normal() > 0.7),
      cat: 1 + Math.floor(3 * uniform()),
      name: ["Ana  Lee", "Bo Chan", " Cy Diaz ", "Di Evans"][id % 4],
      date_str: `${year}-${String(1 + (id % 12)).padStart(2, "0")}-15`,
      value_str: `"$1,${String(id % 1000).padStart(3, "0")}"`,
      treat: id <= 100 ? 1 : 0,
      post: year >= 2006 ? 1 : 0,
      first_treat,
      score,
      d_rd: uniform() < (score >= 0 ? 0.8 : 0.2) ? 1 : 0,
      duration: -Math.log(uniform()) * 10 * Math.exp(-0.2 * x1),
      event: uniform() < 0.7 ? 1 : 0,
      y_cens: Math.max(0, y - 1),
      selected,
      y_sel: selected ? y : "",
      treated_sc: id <= 3 && year >= 2008 ? 1 : 0,
    });
  }
}

let [y, x, z] = [0, 0, 0];
const series = Array.from({ length: 240 }, (_, month) => {
  x = 0.5 * x + normal();
  z = 0.3 * z + normal();
  y = 0.6 * y + 0.3 * x + normal();
  const date = `${2000 + Math.floor(month / 12)}-${String(1 + (month % 12)).padStart(2, "0")}-01`;
  return { date, y, x, z };
});

const base = mkdtempSync(join(tmpdir(), "snippets-"));
const fixtures = join(base, "fixtures");
mkdirSync(join(fixtures, "monthly"), { recursive: true });
writeFileSync(join(fixtures, "data.csv"), csv(panel));
writeFileSync(join(fixtures, "ts.csv"), csv(series));
writeFileSync(join(fixtures, "monthly", "a.csv"), csv(panel.slice(0, 20)));
writeFileSync(join(fixtures, "monthly", "b.csv"), csv(panel.slice(20, 40)));
writeFileSync(
  join(fixtures, "prepare.py"),
  `import pandas as pd
df = pd.read_csv("data.csv")
df.to_stata("data.dta", write_index=False, version=118)
df.to_excel("data.xlsx", index=False, sheet_name="Sheet1")
groups = pd.DataFrame({"g": range(1, 21), "size": range(101, 121)})
groups.to_stata("groups.dta", write_index=False, version=118)
groups.to_csv("groups.csv", index=False)
df.head(30).to_stata("more.dta", write_index=False, version=118)
wide = pd.DataFrame({"id": range(1, 11), "inc2001": range(10), "inc2002": range(10), "inc2003": range(10)})
wide.to_csv("wide.csv", index=False)
wide.to_stata("wide.dta", write_index=False, version=118)
ts = pd.read_csv("ts.csv", parse_dates=["date"])
ts.to_stata("ts.dta", write_index=False, convert_dates={"date": "td"}, version=118)
`,
);

const run = (program, args, cwd, env = {}) =>
  new Promise((resolve) => {
    const child = spawn(program, args, { cwd, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    const timer = setTimeout(() => child.kill("SIGKILL"), 300000);
    child.on("error", (error) => resolve({ code: 1, output: error.message }));
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? 1, output });
    });
  });

const prepared = await run(PROGRAMS.python, ["prepare.py"], fixtures);
if (prepared.code !== 0) throw new Error(prepared.output);

// The command reference says what it assumes is loaded; load exactly that.
const assumed = {
  r: commands ? "suppressMessages(library(tidyverse))\n" : "",
  python: commands ? "import numpy as np\nimport pandas as pd\n" : "",
};

const source = (snippet) => {
  if (snippet.category === "Time Series") return "ts";
  return snippet.title === "Reshape wide to long" ? "wide" : "data";
};

const runners = {
  async stata(snippet, dir) {
    const plus = process.env.STATA_PLUS ? `sysdir set PLUS "${process.env.STATA_PLUS}"\n` : "";
    const code = `${plus}set more off\nuse "${source(snippet)}.dta", clear\n${snippet.code.stata}\n`;
    writeFileSync(join(dir, "snippet.do"), code);
    // The wrapper writes done.txt only if every line ran, whatever the snippet does with Stata's logs.
    writeFileSync(
      join(dir, "run.do"),
      `do snippet.do\nfile open done using done.txt, write replace\nfile close done\n`,
    );
    const stata = [process.env.STATA_DIR ?? "/Applications/Stata", process.env.STATA_EDITION ?? "be"];
    const result = await run(PROGRAMS.python, [RUN_STATA, ...stata, "run.do"], dir);
    return { ok: existsSync(join(dir, "done.txt")), output: result.output };
  },
  async r(snippet, dir) {
    const name = source(snippet) === "wide" ? "wide" : "df";
    // Keep date_str as text, as it is in the .dta copy of the same data.
    const types = source(snippet) === "data" ? `, col_types = readr::cols(date_str = "c")` : "";
    const read = `${name} <- readr::read_csv("${source(snippet)}.csv", show_col_types = FALSE${types})`;
    writeFileSync(join(dir, "snippet.R"), `${assumed.r}${read}\n${snippet.code.r}\n`);
    const result = await run(PROGRAMS.r, ["snippet.R"], dir);
    return { ok: result.code === 0, output: result.output };
  },
  async python(snippet, dir) {
    const name = source(snippet) === "wide" ? "wide" : "df";
    const read = `import pandas as _pd\n${name} = _pd.read_csv("${source(snippet)}.csv")\n`;
    writeFileSync(join(dir, "snippet.py"), `${assumed.python}${read}\n${snippet.code.python}\n`);
    const result = await run(PROGRAMS.python, ["snippet.py"], dir, { MPLBACKEND: "Agg" });
    return { ok: result.code === 0, output: result.output };
  },
};

const all = commands
  ? buildLibrary()
      .filter((entry) => entry.run)
      .map((entry) => ({
        id: entry.id,
        title: entry.name,
        category: entry.category,
        code: { [entry.language]: entry.code },
      }))
  : buildSnippets();
const jobs = all
  .filter((snippet) => !filter || snippet.title.toLowerCase().includes(filter.toLowerCase()))
  .flatMap((snippet) =>
    Object.keys(snippet.code)
      .filter((language) => !only || language === only)
      .map((language) => ({ snippet, language })),
  );

const failures = [];
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const index = next++;
    const { snippet, language } = jobs[index];
    const dir = join(base, String(index));
    cpSync(fixtures, dir, { recursive: true });
    const { ok, output } = await runners[language](snippet, dir);
    if (!ok) failures.push({ language, id: snippet.id, output: output.trim().split("\n").slice(-14).join("\n") });
  }
}
await Promise.all(Array.from({ length: Math.min(6, availableParallelism()) }, worker));
rmSync(base, { recursive: true, force: true });

for (const failure of failures) console.log(`\n=== FAIL ${failure.language}: ${failure.id}\n${failure.output}`);
console.log(`\n${jobs.length - failures.length} of ${jobs.length} snippet runs passed`);
process.exit(failures.length ? 1 : 0);
