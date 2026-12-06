# Programming

## Loop over variables
keywords: foreach for iterate

```stata
foreach v of varlist y x1 x2 {
    quietly summarize `v'
    display "`v': mean = " %6.3f r(mean)
}
```

```r
for (v in c("y", "x1", "x2")) {
  cat(sprintf("%s: mean = %.3f\n", v, mean(df[[v]], na.rm = TRUE)))
}
```

```python
for v in ["y", "x1", "x2"]:
    print(f"{v}: mean = {df[v].mean():.3f}")
```

## Write a function
keywords: program define reusable

```stata
capture program drop zscore
program define zscore
    syntax varlist(numeric)
    foreach v of local varlist {
        quietly summarize `v'
        gen `v'_std = (`v' - r(mean)) / r(sd)
    }
end

zscore y x1
```

```r
zscore <- function(data, vars) {
  for (v in vars) data[[paste0(v, "_std")]] <- as.numeric(scale(data[[v]]))
  data
}

df <- zscore(df, c("y", "x1"))
```

```python
def zscore(data, cols):
    out = data.copy()
    for c in cols:
        out[f"{c}_std"] = (out[c] - out[c].mean()) / out[c].std()
    return out

df = zscore(df, ["y", "x1"])
```

## Collect results into a dataset
keywords: postfile store estimates table

```stata
tempname memory
tempfile results
postfile `memory' str32 outcome double(b se n) using `results'

foreach v of varlist y x2 x3 {
    quietly regress `v' d, vce(robust)
    post `memory' ("`v'") (_b[d]) (_se[d]) (e(N))
}
postclose `memory'

preserve
    use `results', clear
    list
restore
```

```r
results <- do.call(rbind, lapply(c("y", "x2", "x3"), function(v) {
  m <- lm(reformulate("d", v), data = df)
  data.frame(outcome = v, b = coef(m)[["d"]], se = sqrt(vcov(m)["d", "d"]), n = nobs(m))
}))
results
```

```python
import pandas as pd
import statsmodels.formula.api as smf

rows = []
for v in ["y", "x2", "x3"]:
    m = smf.ols(f"{v} ~ d", df).fit(cov_type="HC1")
    rows.append({"outcome": v, "b": m.params["d"], "se": m.bse["d"], "n": int(m.nobs)})
results = pd.DataFrame(rows)
print(results)
```

## Run a regression by group
keywords: statsby split apply

```stata
statsby _b _se, by(g) clear: regress y x1
list in 1/10
```

```r
by_group <- do.call(rbind, lapply(split(df, df$g), function(d) coef(lm(y ~ x1, data = d))))
head(by_group)
```

```python
import statsmodels.formula.api as smf

by_group = df.groupby("g")[["y", "x1"]].apply(lambda d: smf.ols("y ~ x1", d).fit().params)
print(by_group.head())
```

## Checks that stop the script
keywords: assert validate data quality

```stata
assert !missing(id, year)
assert inlist(d, 0, 1)
assert year >= 1900 & year <= 2100
isid id year
```

```r
stopifnot(
  !anyNA(df[, c("id", "year")]),
  all(df$d %in% c(0, 1)),
  all(df$year >= 1900 & df$year <= 2100),
  !anyDuplicated(df[, c("id", "year")])
)
```

```python
assert df[["id", "year"]].notna().all().all()
assert df["d"].isin([0, 1]).all()
assert df["year"].between(1900, 2100).all()
assert not df.duplicated(["id", "year"]).any()
```

## Time a block of code
keywords: timer benchmark speed

```stata
timer clear
timer on 1
regress y x1 x2
timer off 1
timer list 1
```

```r
system.time({
  m <- lm(y ~ x1 + x2, data = df)
})
```

```python
import time

import statsmodels.formula.api as smf

start = time.perf_counter()
m = smf.ols("y ~ x1 + x2", df).fit()
print(f"{time.perf_counter() - start:.3f} seconds")
```
