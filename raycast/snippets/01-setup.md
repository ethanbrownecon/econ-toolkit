# Setup

## Script header and settings
keywords: preamble start boilerplate seed

```stata
clear all
set more off
set varabbrev off
set seed 12345
```

```r
rm(list = ls())
options(scipen = 999)
set.seed(12345)
```

```python
import numpy as np
import pandas as pd

pd.set_option("display.max_columns", None)
rng = np.random.default_rng(12345)
```

## Project folders
keywords: paths directory global working

```stata
global root "."
global raw    "$root/data/raw"
global clean  "$root/data/clean"
global output "$root/output"

foreach dir in "$root/data" "$raw" "$clean" "$output" {
    capture mkdir "`dir'"
}
```

```r
root <- "."
raw <- file.path(root, "data", "raw")
clean <- file.path(root, "data", "clean")
output <- file.path(root, "output")

for (dir in c(raw, clean, output)) dir.create(dir, recursive = TRUE, showWarnings = FALSE)
```

```python
from pathlib import Path

root = Path(".")
raw = root / "data" / "raw"
clean = root / "data" / "clean"
output = root / "output"

for folder in (raw, clean, output):
    folder.mkdir(parents=True, exist_ok=True)
```

## Install packages if missing
keywords: ssc pip cran dependencies

```stata
foreach pkg in reghdfe ftools estout {
    capture which `pkg'
    if _rc ssc install `pkg'
}
```

```r
packages <- c("dplyr", "fixest", "ggplot2")
missing <- setdiff(packages, rownames(installed.packages()))
if (length(missing) > 0) install.packages(missing)
invisible(lapply(packages, library, character.only = TRUE))
```

```python
# Run in a terminal:
#   pip install pandas numpy statsmodels pyfixest matplotlib
import importlib.util

for package in ["pandas", "numpy", "statsmodels", "pyfixest", "matplotlib"]:
    if importlib.util.find_spec(package) is None:
        print(f"Missing: {package}")
```

## Keep a log of the output
keywords: log sink record

```stata
capture log close
log using "analysis.log", replace text

summarize

log close
```

```r
sink("analysis.log", split = TRUE)

print(summary(df))

sink()
```

```python
import contextlib

with open("analysis.log", "w") as log, contextlib.redirect_stdout(log):
    print(df.describe())
```
