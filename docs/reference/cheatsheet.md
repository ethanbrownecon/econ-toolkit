---
hide:
  - toc
---

# Cheat sheet

The commands you will use most, side by side in Stata, R and Python. **Print it:** ++cmd+p++ on a Mac or ++ctrl+p++ on Windows. The site's menus are left off the printout.

R examples assume `library(tidyverse)` and `library(fixest)`. Python examples assume `import pandas as pd`, `import numpy as np`, `import pyfixest as pf`, `import statsmodels.formula.api as smf` and `import seaborn as sns`. `df` is your data.

## Load, look and save

| Task | Stata | R | Python |
|---|---|---|---|
| Open a CSV | `import delimited "f.csv", clear` | `df <- read_csv("f.csv")` | `df = pd.read_csv("f.csv")` |
| Open a Stata file | `use "f.dta", clear` | `df <- haven::read_dta("f.dta")` | `df = pd.read_stata("f.dta")` |
| Open an Excel file | `import excel "f.xlsx", firstrow clear` | `df <- readxl::read_excel("f.xlsx")` | `df = pd.read_excel("f.xlsx")` |
| Variables and types | `describe` | `glimpse(df)` | `df.info()` |
| First rows | `list in 1/5` | `head(df)` | `df.head()` |
| Summary statistics | `summarize` | `summary(df)` | `df.describe()` |
| Frequency table | `tabulate x` | `count(df, x)` | `df["x"].value_counts()` |
| Count missing | `misstable summarize` | `colSums(is.na(df))` | `df.isna().sum()` |
| Save CSV | `export delimited "f.csv", replace` | `write_csv(df, "f.csv")` | `df.to_csv("f.csv", index=False)` |

## Clean and transform

| Task | Stata | R | Python |
|---|---|---|---|
| Keep rows | `keep if x > 0` | `df <- filter(df, x > 0)` | `df = df[df["x"] > 0]` |
| Drop missing | `drop if missing(x)` | `df <- filter(df, !is.na(x))` | `df = df.dropna(subset=["x"])` |
| Keep columns | `keep id x y` | `df <- select(df, id, x, y)` | `df = df[["id", "x", "y"]]` |
| Remove duplicates | `duplicates drop` | `df <- distinct(df)` | `df = df.drop_duplicates()` |
| New variable | `gen y = ln(x)` | `df <- mutate(df, y = log(x))` | `df["y"] = np.log(df["x"])` |
| Dummy variable | `gen d = (x > 10) if !missing(x)` | `mutate(df, d = as.integer(x > 10))` | `df["d"] = (df["x"] > 10).astype(int)` |
| Change values | `replace y = 0 if x < 0` | `mutate(df, y = if_else(x < 0, 0, y))` | `df.loc[df["x"] < 0, "y"] = 0` |
| Rename | `rename old new` | `rename(df, new = old)` | `df.rename(columns={"old": "new"})` |
| Sort | `sort id year` | `arrange(df, id, year)` | `df.sort_values(["id", "year"])` |
| Text to number | `destring x, replace` | `mutate(df, x = as.numeric(x))` | `pd.to_numeric(df["x"], errors="coerce")` |

## Groups, merges and reshaping

| Task | Stata | R | Python |
|---|---|---|---|
| Group mean on every row | `bysort g: egen m = mean(x)` | `mutate(df, m = mean(x), .by = g)` | `df.groupby("g")["x"].transform("mean")` |
| One row per group | `collapse (mean) x, by(g)` | `summarise(df, x = mean(x), .by = g)` | `df.groupby("g", as_index=False)["x"].mean()` |
| Lag within a group | `bysort id (year): gen l = x[_n-1]` | `mutate(df, l = lag(x), .by = id)` | `df.groupby("id")["x"].shift(1)` |
| Merge, keep all of `df` | `merge m:1 id using "o.dta", keep(master match)` | `left_join(df, o, by = "id")` | `df.merge(o, on="id", how="left")` |
| Stack datasets | `append using "o.dta"` | `bind_rows(df, o)` | `pd.concat([df, o])` |
| Wide to long | `reshape long inc, i(id) j(year)` | `pivot_longer(df, starts_with("inc"))` | `df.melt(id_vars="id")` |

Full options for reshaping are in [Coming from Stata](../languages/from-stata.md#merge-append-and-reshape).

## Regressions

| Task | Stata | R (fixest) | Python (pyfixest) |
|---|---|---|---|
| OLS, robust SE | `regress y x, vce(robust)` | `feols(y ~ x, df, vcov = "hetero")` | `pf.feols("y ~ x", df, vcov="hetero")` |
| Clustered SE | `regress y x, vce(cluster g)` | `feols(y ~ x, df, cluster = ~g)` | `pf.feols("y ~ x", df, vcov={"CRV1": "g"})` |
| Category dummies | `regress y x i.g` | `feols(y ~ x + i(g), df)` | `pf.feols("y ~ x + C(g)", df)` |
| Fixed effects | `reghdfe y x, absorb(id year)` | `feols(y ~ x | id + year, df)` | `pf.feols("y ~ x | id + year", df)` |
| Instrumental variables | `ivregress 2sls y (x = z)` | `feols(y ~ 1 | x ~ z, df)` | `pf.feols("y ~ 1 + [x ~ z]", df)` |
| Logit | `logit d x` then `margins, dydx(*)` | `glm(d ~ x, data = df, family = binomial)` | `smf.logit("d ~ x", df).fit()` |
| Table of models | `esttab m1 m2` | `etable(m1, m2)` | `pf.etable([m1, m2])` |
| Table to LaTeX | `esttab using "t.tex", booktabs label` | `etable(m1, tex = TRUE, file = "t.tex")` | `pf.etable([m1], type="tex")` |

## Charts

| Task | Stata | R (ggplot2) | Python |
|---|---|---|---|
| Scatter with fit | `twoway (scatter y x) (lfit y x)` | `ggplot(df, aes(x, y)) + geom_point() + geom_smooth(method = "lm")` | `sns.regplot(data=df, x="x", y="y")` |
| Histogram | `histogram x` | `ggplot(df, aes(x)) + geom_histogram()` | `sns.histplot(data=df, x="x")` |
| Line over time | `line y year` | `ggplot(df, aes(year, y)) + geom_line()` | `df.plot(x="year", y="y")` |
| Save | `graph export "f.pdf"` | `ggsave("f.pdf")` | `fig.savefig("f.pdf")` |

## Help and basics

| Task | Stata | R | Python |
|---|---|---|---|
| Help | `help regress` | `?feols` | `help(pf.feols)` |
| Install a package | `ssc install reghdfe` | `install.packages("fixest")` | `pip install pyfixest` |
| Comment | `* comment` or `// comment` | `# comment` | `# comment` |
| Random seed | `set seed 42` | `set.seed(42)` | `rng = np.random.default_rng(42)` |
| Loop | `foreach v of varlist x y { ... }` | `for (v in c("x", "y")) { ... }` | `for v in ["x", "y"]: ...` |

## Watch out for

- **Stata treats missing as a huge number,** so `x > 10` is true when `x` is missing. Add `if !missing(x)`.
- **R needs `na.rm = TRUE`** in `mean()`, `sum()` and friends when data have gaps. pandas skips missing values by default.
- **Merges in Stata keep everything** by default. R and Python keep only what you ask for. Always check the row count after a merge.
- **Variable names with `_` break LaTeX tables.** Label variables before exporting.

More detail: [Coming from Stata](../languages/from-stata.md) · [Coming from R](../languages/from-r.md) · [Coming from Excel](../languages/from-excel.md) · [Troubleshooting](troubleshooting.md)
