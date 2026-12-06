# Merge, Collapse and Reshape

## Group statistics on every row
keywords: egen transform by group mean

```stata
bysort g: egen y_mean = mean(y)
bysort g: egen y_sd = sd(y)
bysort g: gen g_n = _N
gen y_dev = y - y_mean
```

```r
library(dplyr)

df <- df %>%
  mutate(y_mean = mean(y, na.rm = TRUE), y_sd = sd(y, na.rm = TRUE), g_n = n(), y_dev = y - y_mean, .by = g)
```

```python
grouped = df.groupby("g")["y"]
df["y_mean"] = grouped.transform("mean")
df["y_sd"] = grouped.transform("std")
df["g_n"] = grouped.transform("size")
df["y_dev"] = df["y"] - df["y_mean"]
```

## Collapse to one row per group
keywords: aggregate summarise groupby

```stata
collapse (mean) y_mean=y (sd) y_sd=y (sum) count_total=count (count) n=y, by(g year)
```

```r
library(dplyr)

by_group <- df %>%
  summarise(
    y_mean = mean(y, na.rm = TRUE), y_sd = sd(y, na.rm = TRUE),
    count_total = sum(count, na.rm = TRUE), n = sum(!is.na(y)),
    .by = c(g, year)
  )
```

```python
by_group = df.groupby(["g", "year"], as_index=False).agg(
    y_mean=("y", "mean"), y_sd=("y", "std"), count_total=("count", "sum"), n=("y", "count")
)
```

## Weighted mean by group
keywords: weights aggregate

```stata
collapse (mean) y x1 [aweight = w], by(g)
```

```r
library(dplyr)

by_group <- df %>%
  summarise(across(c(y, x1), ~ weighted.mean(.x, w, na.rm = TRUE)), .by = g)
```

```python
import numpy as np
import pandas as pd

by_group = df.groupby("g")[["y", "x1", "w"]].apply(
    lambda d: pd.Series({v: np.average(d[v], weights=d["w"]) for v in ["y", "x1"]})
)
```

## Merge and check the match
keywords: join m:1 left_join validate

```stata
merge m:1 g using "groups.dta"
tabulate _merge
keep if inlist(_merge, 1, 3)
drop _merge
```

```r
library(dplyr)
library(haven)

groups <- read_dta("groups.dta")
unmatched <- anti_join(df, groups, by = "g")
message(nrow(unmatched), " rows have no match")
df <- left_join(df, groups, by = "g", relationship = "many-to-one")
```

```python
import pandas as pd

groups = pd.read_stata("groups.dta")
df = df.merge(groups, on="g", how="left", validate="many_to_one", indicator=True)
print(df["_merge"].value_counts())
df = df.drop(columns="_merge")
```

## Append datasets
keywords: stack bind rows concat union

```stata
append using "more.dta", generate(source)
```

```r
library(dplyr)
library(haven)

more <- read_dta("more.dta")
df <- bind_rows(original = df, more = more, .id = "source")
```

```python
import pandas as pd

more = pd.read_stata("more.dta")
df = pd.concat([df.assign(source="original"), more.assign(source="more")], ignore_index=True)
```

## Reshape wide to long
keywords: pivot melt gather

```stata
* Columns inc2001, inc2002, ... become one row per id and year
reshape long inc, i(id) j(year)
```

```r
library(tidyr)

# Columns inc2001, inc2002, ... become one row per id and year
long <- pivot_longer(wide, starts_with("inc"), names_to = "year", names_prefix = "inc",
                     names_transform = as.integer, values_to = "inc")
```

```python
import pandas as pd

# Columns inc2001, inc2002, ... become one row per id and year
long = pd.wide_to_long(wide, stubnames="inc", i="id", j="year").reset_index()
```

## Reshape long to wide
keywords: pivot cast spread

```stata
keep id year y
reshape wide y, i(id) j(year)
```

```r
library(tidyr)

wide <- pivot_wider(df, id_cols = id, names_from = year, values_from = y, names_prefix = "y")
```

```python
wide = df.pivot(index="id", columns="year", values="y").add_prefix("y").reset_index()
```

## Sort and rank within groups
keywords: order top rank

```stata
gsort g -y
by g: gen rank = _n
```

```r
library(dplyr)

df <- df %>%
  arrange(g, desc(y)) %>%
  mutate(rank = row_number(), .by = g)
```

```python
df = df.sort_values(["g", "y"], ascending=[True, False])
df["rank"] = df.groupby("g").cumcount() + 1
```

## Keep the first or last row per group
keywords: earliest latest slice

```stata
bysort id (year): keep if _n == _N
```

```r
library(dplyr)

last <- df %>% slice_max(year, n = 1, by = id, with_ties = FALSE)
```

```python
last = df.sort_values(["id", "year"]).drop_duplicates("id", keep="last")
```

## Fill gaps from the previous row
keywords: carry forward ffill locf

```stata
bysort id (year): replace x3 = x3[_n-1] if missing(x3)
```

```r
library(dplyr)
library(tidyr)

df <- df %>%
  arrange(id, year) %>%
  group_by(id) %>%
  fill(x3, .direction = "down") %>%
  ungroup()
```

```python
df = df.sort_values(["id", "year"])
df["x3"] = df.groupby("id")["x3"].ffill()
```
