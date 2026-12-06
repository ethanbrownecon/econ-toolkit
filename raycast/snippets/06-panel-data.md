# Panel Data

## Lags, leads and differences
keywords: xtset previous period shift

```stata
xtset id year
gen y_lag = L.y
gen y_lead = F.y
gen y_diff = D.y
```

```r
library(dplyr)

# Match on the year itself, so gaps in the panel give NA instead of the wrong year
df <- df %>%
  mutate(y_lag = y[match(year - 1, year)],
         y_lead = y[match(year + 1, year)],
         y_diff = y - y_lag,
         .by = id)
```

```python
# Match on the year itself, so gaps in the panel give NaN instead of the wrong year
for name, shift in {"y_lag": 1, "y_lead": -1}.items():
    other = df[["id", "year", "y"]].assign(year=df["year"] + shift).rename(columns={"y": name})
    df = df.merge(other, on=["id", "year"], how="left")
df["y_diff"] = df["y"] - df["y_lag"]
```

## Growth rates
keywords: percent change log difference

```stata
xtset id year
gen growth = (w - L.w) / L.w
gen log_growth = ln(w) - ln(L.w)
```

```r
library(dplyr)

df <- df %>%
  arrange(id, year) %>%
  mutate(growth = w / lag(w) - 1, log_growth = log(w) - lag(log(w)), .by = id)
```

```python
import numpy as np

df = df.sort_values(["id", "year"])
previous = df.groupby("id")["w"].shift(1)
df["growth"] = df["w"] / previous - 1
df["log_growth"] = np.log(df["w"]) - np.log(previous)
```

## Check balance and fill the panel
keywords: tsfill complete unbalanced gaps

```stata
xtset id year
xtdescribe
tsfill, full
```

```r
library(dplyr)
library(tidyr)

table(count(df, id)$n)
df <- complete(df, id, year = full_seq(year, 1))
```

```python
import pandas as pd

print(df.groupby("id").size().value_counts())
full = pd.MultiIndex.from_product(
    [df["id"].unique(), range(df["year"].min(), df["year"].max() + 1)], names=["id", "year"]
)
df = df.set_index(["id", "year"]).reindex(full).reset_index()
```

## Rolling average
keywords: moving window smooth

```stata
xtset id year
gen y_ma3 = (y + L.y + L2.y) / 3
```

```r
library(dplyr)
library(slider)

df <- df %>%
  arrange(id, year) %>%
  mutate(y_ma3 = slide_dbl(y, mean, .before = 2, .complete = TRUE), .by = id)
```

```python
df = df.sort_values(["id", "year"])
df["y_ma3"] = df.groupby("id")["y"].transform(lambda s: s.rolling(3).mean())
```

## Cumulative sum and first year
keywords: running total cohort treatment timing

```stata
bysort id (year): gen cum_count = sum(count)
bysort id: egen first_year_d = min(cond(d == 1, year, .))
```

```r
library(dplyr)

df <- df %>%
  arrange(id, year) %>%
  mutate(cum_count = cumsum(coalesce(count, 0)),
         first_year_d = if (any(d == 1, na.rm = TRUE)) min(year[which(d == 1)]) else NA,
         .by = id)
```

```python
df = df.sort_values(["id", "year"])
df["cum_count"] = df.groupby("id")["count"].cumsum()
df["first_year_d"] = df["year"].where(df["d"] == 1).groupby(df["id"]).transform("min")
```

## Demean within units
keywords: within transformation fixed effects

```stata
foreach v of varlist y x1 {
    bysort id: egen `v'_bar = mean(`v')
    gen `v'_dm = `v' - `v'_bar
}
```

```r
library(dplyr)

df <- df %>%
  mutate(across(c(y, x1), ~ .x - mean(.x, na.rm = TRUE), .names = "{.col}_dm"), .by = id)
```

```python
cols = ["y", "x1"]
demeaned = df[cols] - df.groupby("id")[cols].transform("mean")
df = df.join(demeaned.add_suffix("_dm"))
```

## Index to a base year
keywords: normalize base period 100

```stata
bysort id: egen base = max(cond(year == 2001, w, .))
gen w_index = 100 * w / base
```

```r
library(dplyr)

df <- df %>% mutate(w_index = 100 * w / w[match(2001, year)], .by = id)
```

```python
base = df.loc[df["year"] == 2001].set_index("id")["w"]
df["w_index"] = 100 * df["w"] / df["id"].map(base)
```
