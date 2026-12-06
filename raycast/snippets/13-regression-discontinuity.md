# Regression Discontinuity

## RD plot
keywords: rdplot binned running variable

```stata
* ssc install rdrobust
* score: running variable, cutoff at 0
rdplot y score, c(0)
```

```r
library(rdrobust)

# score: running variable, cutoff at 0
rdplot(y = df$y, x = df$score, c = 0)
```

```python
from rdrobust import rdplot

# score: running variable, cutoff at 0
rdplot(y=df["y"], x=df["score"], c=0)
```

## Sharp regression discontinuity
keywords: rdd local polynomial bandwidth

```stata
* ssc install rdrobust
rdrobust y score, c(0) p(1) kernel(triangular) all
```

```r
library(rdrobust)

m <- rdrobust(y = df$y, x = df$score, c = 0, p = 1, kernel = "triangular")
summary(m, all = TRUE)
```

```python
from rdrobust import rdrobust

m = rdrobust(y=df["y"], x=df["score"], c=0, p=1, kernel="triangular", all=True)
print(m)
```

## Fuzzy regression discontinuity
keywords: rdd compliance instrument

```stata
* ssc install rdrobust
rdrobust y score, c(0) fuzzy(d_rd) all
```

```r
library(rdrobust)

m <- rdrobust(y = df$y, x = df$score, c = 0, fuzzy = df$d_rd)
summary(m, all = TRUE)
```

```python
from rdrobust import rdrobust

m = rdrobust(y=df["y"], x=df["score"], c=0, fuzzy=df["d_rd"], all=True)
print(m)
```

## Manipulation (density) test
keywords: mccrary sorting rddensity

```stata
* Install from the authors (the SSC copy is missing a file):
* net install lpdensity, from("https://raw.githubusercontent.com/nppackages/lpdensity/main/stata") replace
* net install rddensity, from("https://raw.githubusercontent.com/rdpackages/rddensity/main/stata") replace
rddensity score, c(0) plot
```

```r
library(rddensity)

test <- rddensity(df$score, c = 0)
summary(test)
```

```python
from rddensity import rddensity

test = rddensity(df["score"], c=0)
print(test.test)     # p_jk is the robust p-value
```

## Bandwidth sensitivity
keywords: robustness half double

```stata
* ssc install rdrobust
rdbwselect y score, c(0)
rdrobust y score, c(0)
local h = e(h_l)

foreach m in 0.5 0.75 1 1.5 2 {
    quietly rdrobust y score, c(0) h(`=`m' * `h'')
    display "h x `m':  estimate = " %7.3f e(tau_cl) "  robust p = " %5.3f e(pv_rb)
}
```

```r
library(rdrobust)

h <- rdbwselect(df$y, df$score, c = 0)$bws[1, 1]
for (m in c(0.5, 0.75, 1, 1.5, 2)) {
  fit <- rdrobust(df$y, df$score, c = 0, h = m * h)
  cat(sprintf("h x %.2f: estimate = %.3f, robust p = %.3f\n", m, fit$coef[1], fit$pv[3]))
}
```

```python
from rdrobust import rdbwselect, rdrobust

h = rdbwselect(df["y"], df["score"], c=0).bws.iloc[0, 0]
for m in [0.5, 0.75, 1, 1.5, 2]:
    fit = rdrobust(df["y"], df["score"], c=0, h=m * h)
    print(f"h x {m}: estimate = {fit.coef.iloc[0, 0]:.3f}, robust p = {fit.pv.iloc[2, 0]:.3f}")
```

## Covariate balance and placebo cutoffs
keywords: falsification predetermined

```stata
* ssc install rdrobust
foreach v of varlist x1 x2 {
    rdrobust `v' score, c(0)
}

* Placebo cutoff using only one side of the true cutoff
rdrobust y score if score > 0, c(0.5)
```

```r
library(rdrobust)

for (v in c("x1", "x2")) summary(rdrobust(df[[v]], df$score, c = 0))

# Placebo cutoff using only one side of the true cutoff
right <- df[df$score > 0, ]
summary(rdrobust(right$y, right$score, c = 0.5))
```

```python
from rdrobust import rdrobust

for v in ["x1", "x2"]:
    print(rdrobust(df[v], df["score"], c=0))

# Placebo cutoff using only one side of the true cutoff
right = df[df["score"] > 0]
print(rdrobust(right["y"], right["score"], c=0.5))
```
