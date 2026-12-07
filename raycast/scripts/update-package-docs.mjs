// Collects a short description and documentation links for every listed package, from CRAN, PyPI and SSC, into
// src/data/package-docs.json. Needs a network connection. Run it after editing src/data/packages.ts.
import { writeFile } from "node:fs/promises";
import { packages } from "../src/data/packages.ts";

// Community Stata packages whose authors keep a documentation website.
const stataSites = {
  reghdfe: "http://scorreia.com/software/reghdfe/",
  ftools: "https://github.com/sergiocorreia/ftools",
  ivreghdfe: "https://github.com/sergiocorreia/ivreghdfe",
  ppmlhdfe: "https://github.com/sergiocorreia/ppmlhdfe",
  estout: "https://github.com/benjann/estout",
  coefplot: "https://github.com/benjann/coefplot",
  palettes: "https://github.com/benjann/palettes",
  gtools: "https://gtools.readthedocs.io",
  rdrobust: "https://rdpackages.github.io/rdrobust/",
  rddensity: "https://rdpackages.github.io/rddensity/",
  rdlocrand: "https://rdpackages.github.io/rdlocrand/",
  binsreg: "https://nppackages.github.io/binsreg/",
  boottest: "https://github.com/droodman/boottest",
  binscatter: "https://michaelstepner.com/binscatter/",
};

// Python packages whose PyPI entry names no documentation site.
const pythonSites = { marginaleffects: "https://marginaleffects.com" };

async function get(url) {
  const response = await fetch(url, { headers: { "user-agent": "package-docs" }, signal: AbortSignal.timeout(30000) });
  return response.ok ? response.text() : null;
}

// Authors' email addresses have no place in the shipped data.
const clean = (text) =>
  text
    .replace(/<(doi|arxiv|https?):[^>]*>/gi, "")
    .replace(/\S+@@?\S+/g, "")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+/g, " ")
    .replace(/ ([.,;])/g, "$1")
    .trim();

/** Whole sentences up to about `limit` characters. */
function shorten(text, limit = 450) {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit);
  const end = cut.lastIndexOf(". ");
  return end > 150 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))} …`;
}

const sources = {
  async r({ name }) {
    const info = JSON.parse((await get(`https://crandb.r-pkg.org/${name}`)) ?? "{}");
    const sites = (info.URL ?? "").split(/[\s,]+/).filter((url) => url.startsWith("http"));
    const site = sites.find((url) => !url.includes("github.com")) ?? sites[0];
    // A few packages publish no PDF manual.
    const manual = `https://cran.r-project.org/web/packages/${name}/${name}.pdf`;
    const hasManual = (await fetch(manual, { method: "HEAD", signal: AbortSignal.timeout(30000) })).ok;
    return {
      description: shorten(clean([info.Title && `${info.Title}.`, info.Description].filter(Boolean).join(" "))),
      links: [
        ...(site ? [{ title: "Package Website", url: site.replace(/[<>]/g, "") }] : []),
        ...(hasManual ? [{ title: "Reference Manual", url: manual }] : []),
        { title: "CRAN Page and Vignettes", url: `https://cran.r-project.org/package=${name}` },
      ],
    };
  },
  async python({ name }) {
    const { info } = JSON.parse((await get(`https://pypi.org/pypi/${name}/json`)) ?? '{"info":{}}');
    const urls = Object.entries(info.project_urls ?? {});
    const find = (pattern) => urls.find(([key]) => pattern.test(key))?.[1];
    const site =
      pythonSites[name] ?? find(/doc/i) ?? info.docs_url ?? find(/^home/i) ?? info.home_page ?? find(/source|repo/i);
    return {
      description: shorten(clean(info.summary ?? "")),
      links: [
        ...(site ? [{ title: "Documentation", url: site }] : []),
        { title: "PyPI Page", url: `https://pypi.org/project/${name}/` },
      ],
    };
  },
  async stata({ name }) {
    const folder = `http://fmwww.bc.edu/repec/bocode/${name[0].toLowerCase()}/`;
    const manifest = (await get(`${folder}${name}.pkg`)) ?? "";
    const lines = manifest.split(/\r?\n/);
    const text = lines.filter((line) => /^d( |$)/.test(line)).map((line) => line.slice(1).trim());
    const stop = text.findIndex((line) => /^(KW:|Requires|Distribution-Date|Author|Support)/i.test(line));
    const title = (text[0] ?? "").replace(/^'[^']*':\s*/, "");
    const body = text.slice(1, stop === -1 ? text.length : stop).join(" ");
    const requires = text.find((line) => /^Requires/i.test(line)) ?? "";
    const files = lines.filter((line) => /^f .*\.(sthlp|hlp)\s*$/i.test(line)).map((line) => line.slice(2).trim());
    const help = files.find((file) => new RegExp(`(^|/)${name}\\.(sthlp|hlp)$`, "i").test(file)) ?? files[0];
    return {
      description: [shorten(clean(`${title.charAt(0).toUpperCase()}${title.slice(1)}. ${body}`)), clean(requires)]
        .filter((part) => part && part !== ".")
        .join(" "),
      links: [
        ...(stataSites[name] ? [{ title: "Package Website", url: stataSites[name] }] : []),
        ...(help ? [{ title: "Help File", url: new URL(help, folder).href }] : []),
        { title: "Search IDEAS", url: `https://ideas.repec.org/cgi-bin/htsearch?q=${name}` },
      ],
    };
  },
};

const result = {};
let next = 0;
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (next < packages.length) {
      const entry = packages[next++];
      result[`${entry.language}:${entry.name}`] = await sources[entry.language](entry);
    }
  }),
);

const sorted = Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(new URL("../src/data/package-docs.json", import.meta.url), `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`Wrote documentation for ${Object.keys(sorted).length} packages`);
