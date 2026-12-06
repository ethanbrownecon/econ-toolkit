# Instrumental Variables

## Two-stage least squares
keywords: 2sls iv endogeneity

```stata
ivregress 2sls y x1 (d = z), vce(robust) first
```

```r
library(fixest)

m <- feols(y ~ x1 | d ~ z, df, vcov = "hetero")
summary(m)
```

```python
import pyfixest as pf

m = pf.feols("y ~ x1 | d ~ z", df, vcov="hetero")
m.summary()
```

## First stage strength
keywords: weak instruments f statistic reduced form

```stata
ivregress 2sls y x1 (d = z z2), vce(robust)
estat firststage

* First stage and reduced form
regress d z z2 x1, vce(robust)
test z z2
regress y z z2 x1, vce(robust)
```

```r
library(fixest)

m <- feols(y ~ x1 | d ~ z + z2, df, vcov = "hetero")
fitstat(m, ~ ivf + ivwald)
summary(m, stage = 1)
reduced <- feols(y ~ x1 + z + z2, df, vcov = "hetero")
summary(reduced)
```

```python
from linearmodels.iv import IV2SLS

m = IV2SLS.from_formula("y ~ 1 + x1 + [d ~ z + z2]", df).fit(cov_type="robust")
print(m.first_stage)
```

## Overidentification and endogeneity tests
keywords: sargan hansen j durbin wu hausman

```stata
ivregress 2sls y x1 (d = z z2), vce(robust)
estat overid
estat endogenous
```

```r
library(AER)

m <- ivreg(y ~ d + x1 | x1 + z + z2, data = df)
summary(m, diagnostics = TRUE)
```

```python
from linearmodels.iv import IV2SLS

m = IV2SLS.from_formula("y ~ 1 + x1 + [d ~ z + z2]", df).fit(cov_type="robust")
print(m.wooldridge_overid)
print(m.wooldridge_regression)
```

## IV with fixed effects
keywords: panel iv ivreghdfe

```stata
* ssc install ivreghdfe
* ssc install ivreg2
* ssc install ranktest
ivreghdfe y x1 (d = z), absorb(id year) cluster(id)
```

```r
library(fixest)

m <- feols(y ~ x1 | id + year | d ~ z, df, cluster = ~id)
summary(m)
```

```python
import pyfixest as pf

m = pf.feols("y ~ x1 | id + year | d ~ z", df, vcov={"CRV1": "id"})
m.summary()
```

## LIML for weak instruments
keywords: limited information maximum likelihood

```stata
ivregress liml y x1 (d = z z2), vce(robust)
estat firststage
```

```python
from linearmodels.iv import IVLIML

m = IVLIML.from_formula("y ~ 1 + x1 + [d ~ z + z2]", df).fit(cov_type="robust")
print(m.summary)
```
