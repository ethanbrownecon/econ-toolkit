// Reads the command reference in ../commands: one Markdown file per language.
//
//   ## Topic
//   ### name of the command
//   One or two plain sentences on what it does.
//   alias: short forms or other spellings, separated by commas
//   ref: where the full documentation is (see docsUrl)
//   keywords: extra words to search by
//   run: no            (only for examples the checks cannot run)
//   ```stata
//   ...
//   ```
//   note: a pitfall worth knowing
import { readFileSync } from "node:fs";

const FOLDER = new URL("../commands/", import.meta.url);
export const libraryLanguages = ["stata", "r", "python"];

// Documentation sites by R package. Any other CRAN package goes to rdrr.io.
const rBase = ["base", "stats", "utils", "graphics", "grDevices", "methods", "tools"];
const rSites = {
  dplyr: "https://dplyr.tidyverse.org/reference",
  tidyr: "https://tidyr.tidyverse.org/reference",
  readr: "https://readr.tidyverse.org/reference",
  readxl: "https://readxl.tidyverse.org/reference",
  haven: "https://haven.tidyverse.org/reference",
  ggplot2: "https://ggplot2.tidyverse.org/reference",
  stringr: "https://stringr.tidyverse.org/reference",
  lubridate: "https://lubridate.tidyverse.org/reference",
  purrr: "https://purrr.tidyverse.org/reference",
  forcats: "https://forcats.tidyverse.org/reference",
  tibble: "https://tibble.tidyverse.org/reference",
  fixest: "https://lrberge.github.io/fixest/reference",
  "data.table": "https://rdatatable.gitlab.io/data.table/reference",
};

const pythonSites = [
  ["pandas.", (ref) => `https://pandas.pydata.org/docs/reference/api/${ref}.html`],
  ["numpy.random.", (ref) => `https://numpy.org/doc/stable/reference/random/generated/${ref}.html`],
  ["numpy.", (ref) => `https://numpy.org/doc/stable/reference/generated/${ref}.html`],
  ["scipy.", (ref) => `https://docs.scipy.org/doc/scipy/reference/generated/${ref}.html`],
  ["sklearn.", (ref) => `https://scikit-learn.org/stable/modules/generated/${ref}.html`],
  ["matplotlib.", (ref) => `https://matplotlib.org/stable/api/_as_gen/${ref}.html`],
  ["seaborn.", (ref) => `https://seaborn.pydata.org/generated/${ref}.html`],
  ["statsmodels.", (ref) => `https://www.statsmodels.org/stable/generated/${ref}.html`],
];

/**
 * The full documentation address. `ref` is a web address, or:
 * Stata: a help topic. R: package::topic. Python: a dotted name, or page#anchor in the Python library docs.
 */
export function docsUrl(language, ref) {
  if (ref.startsWith("http")) return ref;
  if (language === "stata") return `https://www.stata.com/help.cgi?${ref.replaceAll(" ", "+")}`;
  if (language === "r") {
    const [pkg, topic] = ref.split("::");
    if (!topic) throw new Error(`R ref "${ref}" must be package::topic`);
    if (rBase.includes(pkg)) return `https://stat.ethz.ch/R-manual/R-devel/library/${pkg}/html/${topic}.html`;
    return rSites[pkg] ? `${rSites[pkg]}/${topic}.html` : `https://rdrr.io/cran/${pkg}/man/${topic}.html`;
  }
  const site = pythonSites.find(([prefix]) => ref.startsWith(prefix));
  if (site) return site[1](ref);
  const [page, anchor] = ref.split("#");
  return `https://docs.python.org/3/library/${page}.html${anchor ? `#${anchor}` : ""}`;
}

export function parseCommands(markdown, language) {
  const entries = [];
  for (const topic of markdown.split(/^## /m).slice(1)) {
    const category = topic.slice(0, topic.indexOf("\n")).trim();
    for (const section of topic.split(/^### /m).slice(1)) {
      const name = section.slice(0, section.indexOf("\n")).trim();
      const where = `commands/${language}.md: "${name}"`;
      const block = /^```(\w+)\n([\s\S]*?)^```$/m.exec(section);
      if (!block) throw new Error(`${where} has no code`);
      if (block[1] !== language) throw new Error(`${where} has ${block[1]} code`);
      const before = section.slice(section.indexOf("\n") + 1, block.index);
      const field = (key, text = before) => new RegExp(`^${key}: (.+)$`, "m").exec(text)?.[1].trim();
      const summary = before
        .split("\n")
        .filter((line) => line && !/^(alias|ref|keywords|run): /.test(line))
        .join(" ");
      if (!summary) throw new Error(`${where} has no description`);
      const ref = field("ref") ?? (language === "stata" ? name : undefined);
      if (!ref) throw new Error(`${where} has no "ref:" line`);
      entries.push({
        id: `${language}:${name}`,
        language,
        category,
        name,
        summary,
        aliases: field("alias")?.split(", ") ?? [],
        code: block[2].trimEnd(),
        note: field("note", section.slice(block.index + block[0].length)) ?? "",
        keywords: field("keywords")?.split(" ") ?? [],
        url: docsUrl(language, ref),
        run: field("run") !== "no",
      });
    }
  }
  return entries;
}

export const buildLibrary = () =>
  libraryLanguages.flatMap((language) =>
    parseCommands(readFileSync(new URL(`${language}.md`, FOLDER), "utf8"), language),
  );
