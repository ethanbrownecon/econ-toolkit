# Panel Regression

## Unit fixed effects
keywords: within fe xtreg

```stata
xtset id year
xtreg y x1 x2, fe vce(cluster id)
```

```r
library(fixest)

m <- feols(y ~ x1 + x2 | id, df, cluster = ~id)
summary(m)
```

```python
import pyfixest as pf

m = pf.feols("y ~ x1 + x2 | id", df, vcov={"CRV1": "id"})
m.summary()
```

## Two-way and high-dimensional fixed effects
keywords: reghdfe twfe absorb

```stata
* ssc install reghdfe
* ssc install ftools
reghdfe y x1 x2, absorb(id year) vce(cluster id)
```

```r
library(fixest)

m <- feols(y ~ x1 + x2 | id + year, df, cluster = ~id)
summary(m)
```

```python
import pyfixest as pf

m = pf.feols("y ~ x1 + x2 | id + year", df, vcov={"CRV1": "id"})
m.summary()
```

## Group-specific time effects and trends
keywords: interacted fixed effects linear trends

```stata
* ssc install reghdfe
reghdfe y x1, absorb(id g#year) vce(cluster id)
reghdfe y x1, absorb(id year i.g#c.year) vce(cluster id)
```

```r
library(fixest)

by_year <- feols(y ~ x1 | id + g^year, df, cluster = ~id)
trends <- feols(y ~ x1 | id + year + g[year], df, cluster = ~id)
etable(by_year, trends)
```

```python
import pyfixest as pf

by_year = pf.feols("y ~ x1 | id + g^year", df, vcov={"CRV1": "id"})
by_year.summary()
```

## Random effects and Hausman test
keywords: re gls specification

```stata
xtset id year
xtreg y x1 x2, fe
estimates store fe
xtreg y x1 x2, re
estimates store re
hausman fe re, sigmamore
```

```r
library(plm)

fe <- plm(y ~ x1 + x2, df, index = c("id", "year"), model = "within")
re <- plm(y ~ x1 + x2, df, index = c("id", "year"), model = "random")
phtest(fe, re)
```

```python
import numpy as np
from linearmodels.panel import PanelOLS, RandomEffects
from scipy import stats

panel = df.set_index(["id", "year"])
fe = PanelOLS.from_formula("y ~ x1 + x2 + EntityEffects", panel).fit()
re = RandomEffects.from_formula("y ~ 1 + x1 + x2", panel).fit()

names = ["x1", "x2"]
diff = fe.params[names] - re.params[names]
V = fe.cov.loc[names, names] - re.cov.loc[names, names]
statistic = float(diff @ np.linalg.pinv(V) @ diff)
print("Hausman:", statistic, "p:", stats.chi2.sf(statistic, len(names)))
```

## First differences
keywords: differenced estimator

```stata
xtset id year
regress D.y D.x1 D.x2, vce(cluster id) noconstant
```

```r
library(plm)
library(lmtest)

m <- plm(y ~ x1 + x2 - 1, df, index = c("id", "year"), model = "fd")
coeftest(m, vcov = vcovHC(m, cluster = "group"))
```

```python
from linearmodels.panel import FirstDifferenceOLS

panel = df.set_index(["id", "year"])
m = FirstDifferenceOLS.from_formula("y ~ x1 + x2", panel).fit(cov_type="clustered", cluster_entity=True)
print(m)
```

## Dynamic panel (Arellano-Bond)
keywords: gmm lagged dependent nickell

```stata
xtset id year
xtabond y x1, lags(1) vce(robust)
estat abond
```

```r
library(plm)

m <- pgmm(y ~ lag(y, 1) + x1 | lag(y, 2:99), data = df, index = c("id", "year"),
          effect = "individual", model = "twosteps")
summary(m, robust = TRUE)
```
