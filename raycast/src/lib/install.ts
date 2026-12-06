export type PackageLanguage = "stata" | "r" | "python";

// Python packages whose import name differs from the name you install.
const importNames: Record<string, string> = {
  "scikit-learn": "sklearn",
  beautifulsoup4: "bs4",
  "pandas-datareader": "pandas_datareader",
  DoubleML: "doubleml",
};

// R packages that ship with R, so there is nothing to install.
const recommended = new Set(["MASS", "nnet", "survival"]);

// Packages that need another package installed with them.
const stataNeeds: Record<string, string[]> = {
  reghdfe: ["ftools"],
  ppmlhdfe: ["ftools", "reghdfe"],
  ivreg2: ["ranktest"],
  ivreghdfe: ["ftools", "reghdfe", "ivreg2", "ranktest"],
  csdid: ["drdid"],
  eventstudyinteract: ["avar"],
  rddensity: ["lpdensity"],
  palettes: ["colrspace"],
};

// Packages whose SSC copy does not work, so they come from the authors instead.
const stataSources: Record<string, string> = {
  lpdensity: "https://raw.githubusercontent.com/nppackages/lpdensity/main/stata",
  rddensity: "https://raw.githubusercontent.com/rdpackages/rddensity/main/stata",
};

const stataInstall = (name: string) =>
  stataSources[name] ? `net install ${name}, from("${stataSources[name]}") replace` : `ssc install ${name}, replace`;

export function installCommand(name: string, language: PackageLanguage): string {
  switch (language) {
    case "stata":
      return [...(stataNeeds[name] ?? []), name].map(stataInstall).join("\n");
    case "r":
      return recommended.has(name) ? `# ${name} comes with R\nlibrary(${name})` : `install.packages("${name}")`;
    case "python":
      return `pip install ${name}`;
  }
}

export function loadCommand(name: string, language: PackageLanguage): string {
  switch (language) {
    case "stata":
      return `help ${name}`;
    case "r":
      return `library(${name})`;
    case "python":
      return `import ${importNames[name] ?? name}`;
  }
}

export function pageUrl(name: string, language: PackageLanguage): string {
  switch (language) {
    case "stata":
      return `https://ideas.repec.org/cgi-bin/htsearch?q=${name}`;
    case "r":
      return `https://cran.r-project.org/package=${name}`;
    case "python":
      return `https://pypi.org/project/${name}/`;
  }
}

/** Whether typed text could be a package name, so it is safe to put inside an install command. */
export const isPackageName = (text: string): boolean => /^[A-Za-z][A-Za-z0-9._-]*$/.test(text);
