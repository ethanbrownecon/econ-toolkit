# Inspect Data

## Overview of a dataset
keywords: describe structure types head

```stata
describe
codebook, compact
list in 1/10
```

```r
str(df)
head(df, 10)
dim(df)
```

```python
df.info()
print(df.head(10))
print(df.shape)
```

## Summary statistics
keywords: mean sd percentiles describe

```stata
summarize y x1 x2, detail
tabstat y x1 x2, statistics(n mean sd min p50 max) columns(statistics)
```

```r
library(dplyr)
library(tidyr)

df %>%
  select(y, x1, x2) %>%
  pivot_longer(everything(), names_to = "variable") %>%
  summarise(
    n = sum(!is.na(value)), mean = mean(value, na.rm = TRUE), sd = sd(value, na.rm = TRUE),
    min = min(value, na.rm = TRUE), median = median(value, na.rm = TRUE), max = max(value, na.rm = TRUE),
    .by = variable
  )
```

```python
print(df[["y", "x1", "x2"]].describe(percentiles=[0.1, 0.5, 0.9]).T)
```

## Frequency tables and cross-tabs
keywords: tabulate count crosstab shares

```stata
tabulate cat, missing
tabulate cat d, row column
```

```r
table(df$cat, useNA = "ifany")
prop.table(table(df$cat, df$d), margin = 1)
```

```python
import pandas as pd

print(df["cat"].value_counts(dropna=False))
print(pd.crosstab(df["cat"], df["d"], normalize="index"))
```

## Missing values report
keywords: na count share

```stata
misstable summarize
misstable patterns
```

```r
colSums(is.na(df))
round(colMeans(is.na(df)), 3)
```

```python
report = df.isna().agg(["sum", "mean"]).T
print(report.sort_values("sum", ascending=False))
```

## Check that identifiers are unique
keywords: duplicates key isid assert

```stata
isid id year
duplicates report id year
```

```r
library(dplyr)

dupes <- df %>% count(id, year) %>% filter(n > 1)
stopifnot(nrow(dupes) == 0)
```

```python
dupes = df[df.duplicated(["id", "year"], keep=False)]
assert dupes.empty, f"{len(dupes)} rows share an id and year"
```

## Correlation matrix
keywords: corr pairwise

```stata
pwcorr y x1 x2 x3, sig star(0.05)
```

```r
round(cor(df[, c("y", "x1", "x2", "x3")], use = "pairwise.complete.obs"), 3)
```

```python
print(df[["y", "x1", "x2", "x3"]].corr().round(3))
```
