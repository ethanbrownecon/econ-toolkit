# Clean Variables

## Rename and lowercase variables
keywords: names columns

```stata
rename *, lower
rename x1 income
```

```r
library(dplyr)

df <- df %>%
  rename_with(tolower) %>%
  rename(income = x1)
```

```python
df.columns = df.columns.str.lower().str.strip().str.replace(" ", "_")
df = df.rename(columns={"x1": "income"})
```

## Recode missing-value codes
keywords: -99 -999 sentinel na

```stata
mvdecode x1 x2, mv(-99 -999)
```

```r
library(dplyr)

df <- df %>% mutate(across(c(x1, x2), ~ replace(.x, .x %in% c(-99, -999), NA)))
```

```python
import numpy as np

df[["x1", "x2"]] = df[["x1", "x2"]].replace([-99, -999], np.nan)
```

## Drop or fill missing values
keywords: impute dropna complete cases

```stata
* Drop rows missing any key variable
drop if missing(y, x1, x2)

* Or fill with the mean and flag it
summarize x3
gen x3_missing = missing(x3)
replace x3 = r(mean) if missing(x3)
```

```r
library(dplyr)
library(tidyr)

# Drop rows missing any key variable
df <- df %>% drop_na(y, x1, x2)

# Or fill with the mean and flag it
df <- df %>%
  mutate(x3_missing = as.integer(is.na(x3)),
         x3 = coalesce(x3, mean(x3, na.rm = TRUE)))
```

```python
# Drop rows missing any key variable
df = df.dropna(subset=["y", "x1", "x2"])

# Or fill with the mean and flag it
df = df.assign(x3_missing=df["x3"].isna().astype(int), x3=df["x3"].fillna(df["x3"].mean()))
```

## Remove duplicate rows
keywords: unique distinct dedupe

```stata
duplicates drop
duplicates drop id year, force
```

```r
library(dplyr)

df <- distinct(df)
df <- distinct(df, id, year, .keep_all = TRUE)
```

```python
df = df.drop_duplicates()
df = df.drop_duplicates(subset=["id", "year"], keep="first")
```

## Convert text to numbers
keywords: destring parse commas currency

```stata
destring value_str, gen(value) ignore(",$ ")
```

```r
library(readr)

df$value <- parse_number(df$value_str)
```

```python
import pandas as pd

df["value"] = pd.to_numeric(df["value_str"].str.replace(r"[,$\s]", "", regex=True), errors="coerce")
```

## Clean up text
keywords: string trim lowercase regex

```stata
gen name_clean = lower(strtrim(stritrim(name)))
replace name_clean = ustrregexra(name_clean, "[^a-z0-9 ]", "")
```

```r
library(stringr)

df$name_clean <- df$name %>%
  str_squish() %>%
  str_to_lower() %>%
  str_remove_all("[^a-z0-9 ]")
```

```python
df["name_clean"] = (
    df["name"]
    .str.strip()
    .str.replace(r"\s+", " ", regex=True)
    .str.lower()
    .str.replace(r"[^a-z0-9 ]", "", regex=True)
)
```

## Split a text variable
keywords: separate substring delimiter

```stata
split name, parse(" ") gen(part)
```

```r
library(tidyr)

df <- separate_wider_delim(df, name, delim = " ", names = c("part1", "part2"),
                           too_few = "align_start", too_many = "merge", cols_remove = FALSE)
```

```python
parts = df["name"].str.strip().str.split(n=1, expand=True)
df["part1"], df["part2"] = parts[0], parts.get(1)
```

## Parse dates
keywords: date year month quarter time

```stata
gen date = date(date_str, "YMD")
format date %td

gen yr = year(date)
gen mon = month(date)
gen ym = mofd(date)
format ym %tm
gen yq = qofd(date)
format yq %tq
```

```r
library(lubridate)

df$date <- ymd(df$date_str)
df$yr <- year(df$date)
df$mon <- month(df$date)
df$ym <- floor_date(df$date, "month")
df$yq <- quarter(df$date, type = "year.quarter")
```

```python
import pandas as pd

df["date"] = pd.to_datetime(df["date_str"], format="%Y-%m-%d")
df["yr"] = df["date"].dt.year
df["mon"] = df["date"].dt.month
df["ym"] = df["date"].dt.to_period("M")
df["yq"] = df["date"].dt.to_period("Q")
```

## Encode categories and make dummies
keywords: factor indicator one-hot

```stata
encode name, gen(name_id)
tabulate cat, generate(cat_)
```

```r
df$name_id <- as.integer(factor(df$name))

dummies <- model.matrix(~ factor(cat) - 1, df)
df <- cbind(df, dummies)
```

```python
import pandas as pd

df["name_id"] = pd.factorize(df["name"], sort=True)[0] + 1
df = pd.concat([df, pd.get_dummies(df["cat"], prefix="cat", dtype=int)], axis=1)
```

## Create variables with conditions
keywords: if else case when replace

```stata
gen level = "low" if x1 < 0
replace level = "mid" if inrange(x1, 0, 1)
replace level = "high" if x1 > 1 & !missing(x1)
```

```r
library(dplyr)

df <- df %>%
  mutate(level = case_when(
    x1 < 0 ~ "low",
    x1 <= 1 ~ "mid",
    x1 > 1 ~ "high"
  ))
```

```python
import numpy as np

df["level"] = np.select(
    [df["x1"] < 0, df["x1"].between(0, 1), df["x1"] > 1],
    ["low", "mid", "high"],
    default=None,
)
```

## Cut into bins and quantiles
keywords: quartile decile xtile groups

```stata
xtile x1_q = x1, nquantiles(4)
egen x1_bin = cut(x1), at(-100 -1 0 1 100) icodes
```

```r
library(dplyr)

df$x1_q <- ntile(df$x1, 4)
df$x1_bin <- cut(df$x1, breaks = c(-Inf, -1, 0, 1, Inf), right = FALSE)
```

```python
import numpy as np
import pandas as pd

df["x1_q"] = pd.qcut(df["x1"], 4, labels=False) + 1
df["x1_bin"] = pd.cut(df["x1"], bins=[-np.inf, -1, 0, 1, np.inf], right=False)
```

## Winsorize and trim outliers
keywords: percentile clip extreme

```stata
_pctile x1, percentiles(1 99)
local lo = r(r1)
local hi = r(r2)

* Winsorize: pull extremes in to the cutoffs
gen x1_w = min(max(x1, `lo'), `hi') if !missing(x1)

* Trim: drop extremes
gen x1_t = x1 if inrange(x1, `lo', `hi')
```

```r
q <- quantile(df$x1, c(0.01, 0.99), na.rm = TRUE)

# Winsorize: pull extremes in to the cutoffs
df$x1_w <- pmin(pmax(df$x1, q[1]), q[2])

# Trim: drop extremes
df$x1_t <- ifelse(df$x1 >= q[1] & df$x1 <= q[2], df$x1, NA)
```

```python
lo, hi = df["x1"].quantile([0.01, 0.99])

# Winsorize: pull extremes in to the cutoffs
df["x1_w"] = df["x1"].clip(lo, hi)

# Trim: drop extremes
df["x1_t"] = df["x1"].where(df["x1"].between(lo, hi))
```

## Standardize variables
keywords: z-score normalize scale

```stata
foreach v of varlist x1 x2 x3 {
    egen `v'_z = std(`v')
}
```

```r
library(dplyr)

df <- df %>%
  mutate(across(c(x1, x2, x3), ~ (.x - mean(.x, na.rm = TRUE)) / sd(.x, na.rm = TRUE), .names = "{.col}_z"))
```

```python
cols = ["x1", "x2", "x3"]
z = (df[cols] - df[cols].mean()) / df[cols].std()
df = df.join(z.add_suffix("_z"))
```

## Log and inverse hyperbolic sine
keywords: transform ln asinh zeros

```stata
gen ln_w = ln(w) if w > 0
gen ln1p_count = ln(1 + count)
gen ihs_y = asinh(y)
```

```r
df$ln_w <- ifelse(df$w > 0, log(df$w), NA)
df$ln1p_count <- log1p(df$count)
df$ihs_y <- asinh(df$y)
```

```python
import numpy as np

df["ln_w"] = np.log(df["w"].where(df["w"] > 0))
df["ln1p_count"] = np.log1p(df["count"])
df["ihs_y"] = np.arcsinh(df["y"])
```
