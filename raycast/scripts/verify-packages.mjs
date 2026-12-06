// Checks that every listed package exists on CRAN, PyPI or SSC. Needs a network connection.
import { packages } from "../src/data/packages.ts";

const shipsWithR = new Set(["MASS", "nnet", "survival"]);

const address = ({ name, language }) =>
  ({
    r: `https://crandb.r-pkg.org/${name}`,
    python: `https://pypi.org/pypi/${name}/json`,
    stata: `http://fmwww.bc.edu/repec/bocode/${name[0].toLowerCase()}/${name}.pkg`,
  })[language];

const missing = [];
let next = 0;
async function worker() {
  while (next < packages.length) {
    const entry = packages[next++];
    if (entry.language === "r" && shipsWithR.has(entry.name)) continue;
    const response = await fetch(address(entry), { signal: AbortSignal.timeout(30000) }).catch((error) => error);
    if (!response.ok) missing.push(`${entry.language}: ${entry.name} (${response.status ?? response.message})`);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));

console.log(missing.sort().join("\n"));
console.log(`${packages.length - missing.length} of ${packages.length} packages found`);
process.exit(missing.length ? 1 : 0);
