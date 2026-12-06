# Inference and Simulation

## Bootstrap a statistic
keywords: resampling standard error cluster

```stata
bootstrap _b[x1], reps(500) seed(12345): regress y x1 x2

* Resample whole clusters
bootstrap _b[x1], reps(500) seed(12345) cluster(g): regress y x1 x2
```

```r
library(boot)

set.seed(12345)
coef_x1 <- function(data, i) coef(lm(y ~ x1 + x2, data = data[i, ]))[["x1"]]
b <- boot(df, coef_x1, R = 500)
b
boot.ci(b, type = "perc")
```

```python
import numpy as np
import statsmodels.formula.api as smf

rng = np.random.default_rng(12345)
draws = [
    smf.ols("y ~ x1 + x2", df.sample(len(df), replace=True, random_state=rng)).fit().params["x1"]
    for _ in range(500)
]
print("se:", np.std(draws, ddof=1))
print("95% CI:", np.percentile(draws, [2.5, 97.5]))
```

## Wild cluster bootstrap
keywords: few clusters boottest

```stata
* ssc install boottest
* If Stata says the library is too new for your version, update Stata.
regress y x1 x2, vce(cluster g)
boottest x1, reps(999) seed(12345)
```

```python
import pyfixest as pf

# pip install wildboottest
m = pf.feols("y ~ x1 + x2", df, vcov={"CRV1": "g"})
print(m.wildboottest(param="x1", reps=999, seed=12345))
```

## Permutation (randomization inference) test
keywords: exact placebo fisher

```stata
permute d diff = _b[d], reps(1000) seed(12345): regress y d
```

```r
set.seed(12345)
diff_means <- function(d) mean(df$y[d == 1]) - mean(df$y[d == 0])

observed <- diff_means(df$d)
draws <- replicate(1000, diff_means(sample(df$d)))
(1 + sum(abs(draws) >= abs(observed))) / (1 + length(draws))
```

```python
import numpy as np

rng = np.random.default_rng(12345)
y, d = df["y"].to_numpy(), df["d"].to_numpy()

def diff_means(assignment):
    return y[assignment == 1].mean() - y[assignment == 0].mean()

observed = diff_means(d)
draws = np.array([diff_means(rng.permutation(d)) for _ in range(1000)])
print("p:", (1 + np.sum(np.abs(draws) >= abs(observed))) / (1 + len(draws)))
```

## Monte Carlo simulation
keywords: simulate dgp bias coverage

```stata
capture program drop one_draw
program define one_draw, rclass
    clear
    set obs 200
    gen x = rnormal()
    gen y = 1 + 0.5 * x + rnormal()
    regress y x, vce(robust)
    return scalar b = _b[x]
    return scalar covered = abs(_b[x] - 0.5) <= invttail(e(df_r), 0.025) * _se[x]
end

simulate b = r(b) covered = r(covered), reps(1000) seed(12345): one_draw
summarize b covered
```

```r
set.seed(12345)
one_draw <- function(n = 200) {
  x <- rnorm(n)
  y <- 1 + 0.5 * x + rnorm(n)
  m <- lm(y ~ x)
  ci <- confint(m)["x", ]
  c(b = coef(m)[["x"]], covered = ci[[1]] <= 0.5 && 0.5 <= ci[[2]])
}

results <- t(replicate(1000, one_draw()))
colMeans(results)
```

```python
import numpy as np
import statsmodels.api as sm

rng = np.random.default_rng(12345)

def one_draw(n=200):
    x = rng.normal(size=n)
    y = 1 + 0.5 * x + rng.normal(size=n)
    m = sm.OLS(y, sm.add_constant(x)).fit()
    lo, hi = m.conf_int()[1]
    return m.params[1], lo <= 0.5 <= hi

results = np.array([one_draw() for _ in range(1000)])
print("mean b:", results[:, 0].mean(), "coverage:", results[:, 1].mean())
```

## Multiple hypothesis corrections
keywords: bonferroni holm benjamini hochberg fdr

```stata
local m = 3
foreach v of varlist y x1 x2 {
    quietly regress `v' d, vce(robust)
    local p = 2 * ttail(e(df_r), abs(_b[d] / _se[d]))
    display "`v': p = " %6.4f `p' "   Bonferroni p = " %6.4f min(1, `p' * `m')
}
```

```r
p <- sapply(c("y", "x1", "x2"), function(v) summary(lm(df[[v]] ~ df$d))$coefficients[2, 4])
data.frame(p = p, bonferroni = p.adjust(p, "bonferroni"), holm = p.adjust(p, "holm"), bh = p.adjust(p, "BH"))
```

```python
import pandas as pd
import statsmodels.formula.api as smf
from statsmodels.stats.multitest import multipletests

outcomes = ["y", "x1", "x2"]
p = [smf.ols(f"{v} ~ d", df).fit().pvalues["d"] for v in outcomes]
table = pd.DataFrame({"p": p}, index=outcomes)
for method in ["bonferroni", "holm", "fdr_bh"]:
    table[method] = multipletests(p, method=method)[1]
print(table)
```
