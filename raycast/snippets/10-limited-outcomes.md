# Binary, Count and Limited Outcomes

## Linear probability model
keywords: lpm binary

```stata
regress b x1 x2, vce(robust)
```

```r
library(fixest)

m <- feols(b ~ x1 + x2, df, vcov = "hetero")
summary(m)
```

```python
import statsmodels.formula.api as smf

m = smf.ols("b ~ x1 + x2", df).fit(cov_type="HC1")
print(m.summary())
```

## Logit with marginal effects
keywords: logistic binary odds margins

```stata
logit b x1 x2, vce(robust)
margins, dydx(*)
logit b x1 x2, or
```

```r
library(marginaleffects)

m <- glm(b ~ x1 + x2, data = df, family = binomial("logit"))
avg_slopes(m, vcov = "HC1")
exp(coef(m))
```

```python
import numpy as np
import statsmodels.formula.api as smf

m = smf.logit("b ~ x1 + x2", df).fit(cov_type="HC1")
print(m.get_margeff().summary())
print(np.exp(m.params))
```

## Probit with marginal effects
keywords: binary normal margins

```stata
probit b x1 x2, vce(robust)
margins, dydx(*)
```

```r
library(marginaleffects)

m <- glm(b ~ x1 + x2, data = df, family = binomial("probit"))
avg_slopes(m, vcov = "HC1")
```

```python
import statsmodels.formula.api as smf

m = smf.probit("b ~ x1 + x2", df).fit(cov_type="HC1")
print(m.get_margeff().summary())
```

## Ordered logit
keywords: ordinal ranked ologit

```stata
ologit ord x1 x2, vce(robust)
margins, dydx(*) predict(outcome(3))
```

```r
library(MASS)

m <- polr(factor(ord, ordered = TRUE) ~ x1 + x2, data = df, Hess = TRUE)
summary(m)
```

```python
from statsmodels.miscmodels.ordinal_model import OrderedModel

m = OrderedModel(df["ord"], df[["x1", "x2"]], distr="logit").fit(method="bfgs")
print(m.summary())
```

## Multinomial logit
keywords: unordered choice mlogit

```stata
mlogit cat x1 x2, baseoutcome(1) vce(robust)
margins, dydx(*) predict(outcome(2))
```

```r
library(nnet)

m <- multinom(factor(cat) ~ x1 + x2, data = df)
summary(m)
```

```python
import statsmodels.formula.api as smf

m = smf.mnlogit("cat ~ x1 + x2", df).fit()
print(m.summary())
```

## Poisson and PPML with fixed effects
keywords: count gravity ppmlhdfe

```stata
poisson count x1 x2, vce(robust)

* ssc install ppmlhdfe
ppmlhdfe count x1 x2, absorb(id year) vce(cluster id)
```

```r
library(fixest)

plain <- fepois(count ~ x1 + x2, df, vcov = "hetero")
fixed <- fepois(count ~ x1 + x2 | id + year, df, cluster = ~id)
etable(plain, fixed)
```

```python
import pyfixest as pf

plain = pf.fepois("count ~ x1 + x2", df, vcov="hetero")
fixed = pf.fepois("count ~ x1 + x2 | id + year", df, vcov={"CRV1": "id"})
plain.summary()
fixed.summary()
```

## Negative binomial
keywords: count overdispersion nbreg

```stata
nbreg count x1 x2, vce(robust)
```

```r
library(MASS)

m <- glm.nb(count ~ x1 + x2, data = df)
summary(m)
```

```python
import statsmodels.formula.api as smf

m = smf.negativebinomial("count ~ x1 + x2", df).fit(cov_type="HC1", maxiter=200)
print(m.summary())
```

## Tobit for censored outcomes
keywords: censoring zero corner solution

```stata
tobit y_cens x1 x2, ll(0) vce(robust)
```

```r
library(AER)

m <- tobit(y_cens ~ x1 + x2, left = 0, data = df)
summary(m)
```

## Heckman selection model
keywords: sample selection inverse mills

```stata
heckman y_sel x1 x2, select(selected = x1 x2 z) twostep
```

```r
library(sampleSelection)

m <- heckit(selected ~ x1 + x2 + z, y_sel ~ x1 + x2, data = df)
summary(m)
```

```python
import statsmodels.api as sm
from scipy.stats import norm

# Two-step estimate. These second-stage standard errors ignore the first step: bootstrap for inference.
Z = sm.add_constant(df[["x1", "x2", "z"]])
first = sm.Probit(df["selected"], Z).fit()
index = Z @ first.params
df["mills"] = norm.pdf(index) / norm.cdf(index)

sample = df[df["selected"] == 1]
X = sm.add_constant(sample[["x1", "x2", "mills"]])
print(sm.OLS(sample["y_sel"], X).fit().summary())
```

## Survival analysis
keywords: duration hazard cox kaplan-meier

```stata
stset duration, failure(event)
sts graph, by(d)
stcox x1 x2 d, vce(robust)
```

```r
library(survival)

km <- survfit(Surv(duration, event) ~ d, data = df)
plot(km, col = 1:2)
m <- coxph(Surv(duration, event) ~ x1 + x2 + d, data = df, robust = TRUE)
summary(m)
```

```python
from lifelines import CoxPHFitter, KaplanMeierFitter

ax = None
for value, group in df.groupby("d"):
    km = KaplanMeierFitter().fit(group["duration"], group["event"], label=f"d = {value}")
    ax = km.plot_survival_function(ax=ax)

m = CoxPHFitter().fit(df[["duration", "event", "x1", "x2", "d"]], "duration", "event", robust=True)
m.print_summary()
```
