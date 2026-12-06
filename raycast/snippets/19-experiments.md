# Experiments

## Sample size for a given effect
keywords: power analysis rct

```stata
power twomeans 0 0.2, sd(1) power(0.8) alpha(0.05)
```

```r
power.t.test(delta = 0.2, sd = 1, power = 0.8, sig.level = 0.05)
```

```python
from statsmodels.stats.power import TTestIndPower

n = TTestIndPower().solve_power(effect_size=0.2, power=0.8, alpha=0.05)
print("per arm:", n)
```

## Minimum detectable effect
keywords: mde power

```stata
power twomeans 0, n(1000) sd(1) power(0.8)
```

```r
power.t.test(n = 500, sd = 1, power = 0.8, sig.level = 0.05)$delta
```

```python
from statsmodels.stats.power import TTestIndPower

print(TTestIndPower().solve_power(nobs1=500, power=0.8, alpha=0.05))
```

## Power with clustering
keywords: design effect icc cluster randomized

```stata
power twomeans 0 0.2, sd(1) cluster m1(20) m2(20) rho(0.05)
```

```r
n_individual <- power.t.test(delta = 0.2, sd = 1, power = 0.8)$n
m <- 20       # people per cluster
icc <- 0.05
ceiling(n_individual * (1 + (m - 1) * icc) / m)   # clusters per arm
```

```python
import math

from statsmodels.stats.power import TTestIndPower

n_individual = TTestIndPower().solve_power(effect_size=0.2, power=0.8, alpha=0.05)
m, icc = 20, 0.05   # people per cluster, intracluster correlation
print("clusters per arm:", math.ceil(n_individual * (1 + (m - 1) * icc) / m))
```

## Simple randomization
keywords: random assignment treatment

```stata
set seed 12345
isid id year
sort id year
gen u = runiform()
sort u
gen assign = _n <= _N / 2
```

```r
set.seed(12345)
df$assign <- sample(rep(c(0, 1), length.out = nrow(df)))
```

```python
import numpy as np

rng = np.random.default_rng(12345)
df["assign"] = rng.permutation(np.arange(len(df)) % 2)
```

## Stratified randomization
keywords: block strata

```stata
set seed 12345
sort id year
gen u = runiform()
bysort g (u): gen assign = mod(_n + (runiform() < 0.5), 2) if _n == 1
bysort g (u): replace assign = mod(assign[1] + _n - 1, 2)
```

```r
library(randomizr)

set.seed(12345)
df$assign <- block_ra(blocks = df$g)
```

```python
import numpy as np

rng = np.random.default_rng(12345)

def assign_block(block):
    arms = (np.arange(len(block)) + rng.integers(2)) % 2
    return block.assign(assign=rng.permutation(arms))

df = df.groupby("g", group_keys=False)[df.columns].apply(assign_block)
```

## Cluster randomization
keywords: group level assignment

```stata
set seed 12345
preserve
    keep g
    duplicates drop
    sort g
    gen u = runiform()
    sort u
    gen assign = _n <= _N / 2
    keep g assign
    tempfile arms
    save `arms'
restore
merge m:1 g using `arms', nogenerate
```

```r
library(randomizr)

set.seed(12345)
df$assign <- cluster_ra(clusters = df$g)
```

```python
import numpy as np

rng = np.random.default_rng(12345)
clusters = np.sort(df["g"].unique())
arms = dict(zip(clusters, rng.permutation(np.arange(len(clusters)) % 2)))
df["assign"] = df["g"].map(arms)
```
