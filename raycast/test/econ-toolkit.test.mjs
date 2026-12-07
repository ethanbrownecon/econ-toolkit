import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { buildLibrary, docsUrl, parseCommands } from "../scripts/commands-lib.mjs";
import { buildSnippets, parseLibrary } from "../scripts/library.mjs";
import { buildCommands, copyText, splitRow } from "../scripts/site.mjs";
import { layouts } from "../src/data/documents.ts";
import { packages } from "../src/data/packages.ts";
import { snippets } from "../src/data/snippets.ts";
import { symbolCategories, symbols } from "../src/data/symbols.ts";
import { wrap } from "../src/lib/format.ts";
import { installCommand, isPackageName, loadCommand } from "../src/lib/install.ts";
import { fence, readSaved, shareIssue, storagePrefix } from "../src/lib/mine.ts";
import { isWebAddress, packagePrefix, readPackages } from "../src/lib/mine-packages.ts";
import { renderSvg } from "../src/lib/render.ts";

const jel = JSON.parse(readFileSync(new URL("../src/data/jel.json", import.meta.url), "utf8"));

test("snippet ids are unique", () => {
  assert.equal(new Set(snippets.map((s) => s.id)).size, snippets.length);
});

const formulas = [...snippets, ...symbols];

test("symbols stay apart from the expressions", () => {
  assert.equal(new Set(formulas.map((s) => s.id)).size, formulas.length);
  const shared = symbolCategories.filter((name) => snippets.some((s) => s.category === name));
  assert.deepEqual(shared, []);
});

test("every snippet and symbol renders in the preview engine", () => {
  const failures = formulas.flatMap((s) => {
    try {
      renderSvg(s.preview ?? s.tex, "#000000");
      return [];
    } catch (error) {
      return [`${s.id}: ${error.message}`];
    }
  });
  assert.deepEqual(failures, []);
});

test("bad TeX throws instead of rendering an error box", () => {
  assert.throws(() => renderSvg("\\notacommand{x}", "#000000"));
});

const pdflatex = ["/Library/TeX/texbin/pdflatex", "/usr/local/bin/pdflatex", "/usr/bin/pdflatex"].find(existsSync);

test(
  "every snippet and symbol compiles with pdflatex in each format",
  { skip: !pdflatex && "pdflatex not installed" },
  () => {
    const body = formulas
      .flatMap((s) => ["equation", "inline"].map((format) => `% ${s.id}\n${wrap(s.tex, format)}\n\n`))
      .join("");
    const dir = mkdtempSync(join(tmpdir(), "econ-toolkit-"));
    try {
      writeFileSync(
        join(dir, "all.tex"),
        `\\documentclass{article}\n\\usepackage{amsmath,amssymb}\n\\begin{document}\n${body}\\end{document}\n`,
      );
      execFileSync(pdflatex, ["-halt-on-error", "-interaction=nonstopmode", "all.tex"], { cwd: dir, stdio: "pipe" });
    } catch (error) {
      assert.fail(error.stdout?.toString().split("\n").slice(-30).join("\n") ?? error.message);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
);

test("raw and display formats", () => {
  assert.equal(wrap("x", "raw"), "x");
  assert.equal(wrap("x", "display"), "$$\nx\n$$");
  assert.equal(wrap("a\nb", "inline"), "$a b$");
});

test("JEL data covers the hierarchy", () => {
  const codes = new Map(jel.map((entry) => [entry.code, entry.name]));
  assert.equal(codes.size, jel.length);
  assert.equal(codes.get("J22"), "Time Allocation and Labor Supply");
  for (const code of codes.keys()) {
    assert.match(code, /^[A-Z](\d\d?)?$/);
    assert.ok(codes.has(code[0]), `no top-level category for ${code}`);
  }
});

const data = (file) => JSON.parse(readFileSync(new URL(`../src/data/${file}`, import.meta.url), "utf8"));

test("shipped data matches the website and snippet library (run `npm run sync` if this fails)", () => {
  assert.deepEqual(data("commands.json"), JSON.parse(JSON.stringify(buildCommands())));
  assert.deepEqual(data("code.json"), JSON.parse(JSON.stringify(buildSnippets())));
  assert.deepEqual(data("library.json"), JSON.parse(JSON.stringify(buildLibrary())));
});

test("table rows keep pipes that belong to code", () => {
  assert.deepEqual(splitRow("| FE | `y ~ x | id` | a \\| b |"), ["FE", "`y ~ x | id`", "a | b"]);
});

test("copy text joins steps, picks one of several choices, skips prose", () => {
  assert.equal(copyText("`logit d x` then `margins`"), "logit d x\nmargins");
  assert.equal(copyText("`* a` or `// a`"), "* a");
  assert.equal(copyText("`df` (in Jupyter)"), "df");
  assert.equal(copyText("skips missing"), undefined);
});

test("snippet files parse and reject mistakes", () => {
  const page = "# C\n\n## T\nkeywords: a b\n\n```r\n# a comment\n1\n```\n";
  assert.deepEqual(parseLibrary(page, "f.md"), [
    { id: "f:T", title: "T", category: "C", keywords: ["a", "b"], code: { r: "# a comment\n1" } },
  ]);
  assert.throws(() => parseLibrary("# C\n\n## Empty\n", "f.md"), /no code/);
});

test("snippet ids are unique across the code library", () => {
  const all = data("code.json");
  assert.equal(new Set(all.map((s) => s.id)).size, all.length);
});

test("snippets use no bundled example datasets or web addresses", () => {
  // R's data("name") call loads a bundled dataset; match.data() and similar do not.
  const banned = /https?:\/\/|sysuse|webuse|bcuse|\bwooldridge\b|load_dataset|(^|[^\w.])data\(["a-z]/m;
  const withoutInstallNotes = (code) => code.replace(/^\* net install .*$/gm, "");
  for (const s of data("code.json"))
    for (const code of Object.values(s.code)) assert.doesNotMatch(withoutInstallNotes(code), banned, s.id);
});

test("packages are listed once per language", () => {
  assert.equal(new Set(packages.map((p) => `${p.language}:${p.name}`)).size, packages.length);
});

test("install and load commands", () => {
  assert.equal(installCommand("reghdfe", "stata"), "ssc install ftools, replace\nssc install reghdfe, replace");
  assert.match(installCommand("rddensity", "stata"), /^net install lpdensity, .*\nnet install rddensity, /);
  assert.equal(installCommand("fixest", "r"), 'install.packages("fixest")');
  assert.equal(installCommand("scikit-learn", "python"), "pip install scikit-learn");
  assert.equal(loadCommand("scikit-learn", "python"), "import sklearn");
});

test("typed text only becomes a command when it looks like a package name", () => {
  assert.ok(isPackageName("data.table"));
  for (const text of ["", "fixed effects", 'x"); system("ls', "-r", "a;b"]) assert.ok(!isPackageName(text), text);
});

test("document layouts compile on their own", { skip: !pdflatex && "pdflatex not installed" }, () => {
  for (const layout of layouts) {
    const dir = mkdtempSync(join(tmpdir(), "econ-toolkit-"));
    try {
      writeFileSync(join(dir, "doc.tex"), layout.tex);
      execFileSync(pdflatex, ["-halt-on-error", "-interaction=nonstopmode", "doc.tex"], { cwd: dir, stdio: "pipe" });
    } catch (error) {
      assert.fail(`${layout.id}\n` + (error.stdout?.toString().split("\n").slice(-30).join("\n") ?? error.message));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

const mine = {
  id: "1",
  title: "Fixed effects & more",
  kind: "stata",
  keywords: "fe",
  code: "reghdfe y x+z, a(id) // 50%",
};

test("saved snippets load in title order and damaged entries are skipped", () => {
  const other = { ...mine, id: "2", title: "Another" };
  const saved = readSaved({
    [`${storagePrefix}1`]: JSON.stringify(mine),
    [`${storagePrefix}2`]: JSON.stringify(other),
    [`${storagePrefix}3`]: "not json",
    [`${storagePrefix}4`]: JSON.stringify({ ...mine, id: "4", kind: "cobol" }),
    unrelated: JSON.stringify(mine),
  });
  assert.deepEqual(saved, [other, mine]);
});

test("code containing backticks stays inside its block", () => {
  assert.equal(fence("x", "r"), "```r\nx\n```");
  assert.equal(fence("```\nx\n```", "r"), "````r\n```\nx\n```\n````");
});

test("sharing fills in a GitHub issue without altering the code", () => {
  const issue = shareIssue(mine);
  const query = new URL(issue.url).searchParams;
  assert.ok(issue.fits);
  assert.ok(issue.url.startsWith("https://github.com/ethanbrownecon/econ-toolkit/issues/new?"));
  assert.equal(query.get("title"), "Snippet: Fixed effects & more");
  assert.ok(query.get("body").includes("reghdfe y x+z, a(id) // 50%"));
});

test("a snippet too long for the address is pasted by hand instead", () => {
  const issue = shareIssue({ ...mine, code: "display 1\n".repeat(2000) });
  assert.equal(issue.fits, false);
  assert.ok(issue.url.length < 500);
  assert.ok(issue.body.includes("display 1"));
});

test("cheat sheet rows and code snippets can be told apart, so a customized block stays with its entry", () => {
  const rows = buildCommands().map((row) => `${row.section}:${row.task}`);
  assert.equal(new Set(rows).size, rows.length);
  const ids = buildSnippets().map((snippet) => snippet.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("every command has a description, an example and a documentation link", () => {
  const library = buildLibrary();
  assert.equal(new Set(library.map((entry) => entry.id)).size, library.length);
  for (const entry of library) {
    assert.ok(entry.summary && entry.code && entry.category, entry.id);
    assert.ok(isWebAddress(entry.url), `${entry.id}: ${entry.url}`);
  }
  for (const language of ["stata", "r", "python"]) {
    assert.ok(library.filter((entry) => entry.language === language).length >= 100, language);
  }
});

test("documentation references turn into the right addresses", () => {
  assert.equal(docsUrl("stata", "graph bar"), "https://www.stata.com/help.cgi?graph+bar");
  assert.equal(docsUrl("r", "stats::lm"), "https://stat.ethz.ch/R-manual/R-devel/library/stats/html/lm.html");
  assert.equal(docsUrl("r", "dplyr::mutate"), "https://dplyr.tidyverse.org/reference/mutate.html");
  assert.equal(docsUrl("python", "pandas.merge"), "https://pandas.pydata.org/docs/reference/api/pandas.merge.html");
  assert.equal(docsUrl("python", "functions#help"), "https://docs.python.org/3/library/functions.html#help");
  assert.equal(docsUrl("python", "https://example.org/a"), "https://example.org/a");
  assert.throws(() => docsUrl("r", "lm"));
});

test("a command entry without a description or a reference is refused", () => {
  const code = "```r\nx\n```\n";
  assert.throws(() => parseCommands(`## T\n### a\nref: base::sum\n${code}`, "r"), /no description/);
  assert.throws(() => parseCommands(`## T\n### a\nDoes a thing.\n${code}`, "r"), /no "ref:"/);
  const [entry] = parseCommands(`## T\n### a\nDoes a thing.\nref: base::sum\n${code}note: careful\n`, "r");
  assert.equal(entry.note, "careful");
  assert.equal(entry.run, true);
});

test("every listed package has documentation links", () => {
  const docs = data("package-docs.json");
  for (const { language, name } of packages) {
    const entry = docs[`${language}:${name}`];
    assert.ok(entry?.links.length, `${language}:${name} (run \`npm run update-package-docs\`)`);
    for (const link of entry.links) assert.ok(isWebAddress(link.url), `${name}: ${link.url}`);
    assert.ok(!/\S@\S/.test(entry.description), `${name} description holds an email address`);
  }
});

test("added packages load in name order and damaged entries are skipped", () => {
  const entry = { id: "1", name: "zeta", language: "r", purpose: "", install: "x", load: "", url: "" };
  const saved = readPackages({
    [`${packagePrefix}1`]: JSON.stringify(entry),
    [`${packagePrefix}2`]: JSON.stringify({ ...entry, id: "2", name: "alpha" }),
    [`${packagePrefix}3`]: "{",
    [`${storagePrefix}9`]: JSON.stringify(entry),
  });
  assert.deepEqual(
    saved.map((item) => item.name),
    ["alpha", "zeta"],
  );
  assert.ok(isWebAddress("https://example.org"));
  assert.ok(!isWebAddress("javascript:alert(1)"));
});

test("short forms are listed with their command", () => {
  const find = (id) => buildLibrary().find((entry) => entry.id === id);
  assert.deepEqual(find("stata:regress").aliases, ["reg"]);
  assert.deepEqual(find("stata:generate").aliases, ["gen", "g"]);
  assert.ok(find("stata:quietly").aliases.includes("qui"));
  assert.ok(!find("stata:regress").summary.includes("reg,"));
  // Stata rejects shortened forms of these.
  for (const name of ["preserve", "predict", "poisson", "kdensity"])
    assert.deepEqual(find(`stata:${name}`).aliases, []);
});
