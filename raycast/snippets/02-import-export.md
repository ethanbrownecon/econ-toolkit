# Import and Export

## Read a CSV file
keywords: load open import delimited

```stata
import delimited "data.csv", clear varnames(1) case(preserve)
```

```r
library(readr)
df <- read_csv("data.csv", na = c("", "NA", "."))
```

```python
import pandas as pd

df = pd.read_csv("data.csv", na_values=["."])
```

## Read an Excel file
keywords: load xlsx sheet

```stata
import excel "data.xlsx", sheet("Sheet1") firstrow clear
```

```r
library(readxl)
df <- read_excel("data.xlsx", sheet = "Sheet1")
```

```python
import pandas as pd

df = pd.read_excel("data.xlsx", sheet_name="Sheet1")
```

## Read a Stata file
keywords: load dta labels

```stata
use "data.dta", clear
```

```r
library(haven)
df <- read_dta("data.dta")
df <- as_factor(df, only_labelled = TRUE)
```

```python
import pandas as pd

df = pd.read_stata("data.dta")
```

## Save data
keywords: write export csv dta excel

```stata
save "clean.dta", replace
export delimited "clean.csv", replace
export excel "clean.xlsx", firstrow(variables) replace
```

```r
library(readr)
library(haven)
library(writexl)

write_csv(df, "clean.csv")
write_dta(df, "clean.dta")
write_xlsx(df, "clean.xlsx")
saveRDS(df, "clean.rds")
```

```python
df.to_csv("clean.csv", index=False)
df.to_stata("clean.dta", write_index=False)
df.to_excel("clean.xlsx", index=False)
```

## Read and stack every CSV in a folder
keywords: append loop many files combine

```stata
local files : dir "monthly" files "*.csv"
tempfile combined
local first = 1

foreach f of local files {
    import delimited "monthly/`f'", clear
    gen source = "`f'"
    if !`first' append using `combined'
    save `combined', replace
    local first = 0
}
```

```r
library(dplyr)
library(readr)

files <- list.files("monthly", pattern = "\\.csv$", full.names = TRUE)
names(files) <- basename(files)
df <- bind_rows(lapply(files, read_csv), .id = "source")
```

```python
from pathlib import Path

import pandas as pd

files = sorted(Path("monthly").glob("*.csv"))
df = pd.concat((pd.read_csv(f).assign(source=f.name) for f in files), ignore_index=True)
```
