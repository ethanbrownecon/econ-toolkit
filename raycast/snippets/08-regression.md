# Linear Regression

## OLS with robust standard errors
keywords: heteroskedasticity white reg lm

```stata
regress y x1 x2, vce(robust)
```

```r
library(fixest)

m <- feols(y ~ x1 + x2, df, vcov = "hetero")
summary(m)
```

```python
import statsmodels.formula.api as smf

m = smf.ols("y ~ x1 + x2", df).fit(cov_type="HC1")
print(m.summary())
```

## Clustered standard errors
keywords: cluster robust

```stata
regress y x1 x2, vce(cluster g)
```

```r
library(fixest)

m <- feols(y ~ x1 + x2, df, cluster = ~g)
summary(m)
```

```python
import pyfixest as pf

m = pf.feols("y ~ x1 + x2", df, vcov={"CRV1": "g"})
m.summary()
```

## Two-way clustering
keywords: multiway cluster

```stata
* ssc install reghdfe
reghdfe y x1 x2, noabsorb vce(cluster g year)
```

```r
library(fixest)

m <- feols(y ~ x1 + x2, df, cluster = ~ g + year)
summary(m)
```

```python
import pyfixest as pf

m = pf.feols("y ~ x1 + x2", df, vcov={"CRV1": "g + year"})
m.summary()
```

## Weighted least squares
keywords: wls aweight pweight survey

```stata
regress y x1 x2 [pweight = w]
```

```r
library(fixest)

m <- feols(y ~ x1 + x2, df, weights = ~w, vcov = "hetero")
summary(m)
```

```python
import statsmodels.formula.api as smf

m = smf.wls("y ~ x1 + x2", df, weights=df["w"]).fit(cov_type="HC1")
print(m.summary())
```

## Interactions and marginal effects
keywords: interaction slope margins heterogeneity

```stata
regress y c.x1##i.d, vce(robust)
margins d, dydx(x1)
```

```r
library(marginaleffects)

m <- lm(y ~ x1 * d, df)
avg_slopes(m, variables = "x1", by = "d", vcov = "HC1")
```

```python
import statsmodels.formula.api as smf

m = smf.ols("y ~ x1 * d", df).fit(cov_type="HC1")
print(m.summary())
print(m.t_test("x1 = 0"))            # slope when d = 0
print(m.t_test("x1 + x1:d = 0"))     # slope when d = 1
```

## Polynomial and spline terms
keywords: quadratic nonlinear flexible

```stata
regress y c.x1##c.x1, vce(robust)
margins, dydx(x1) at(x1 = (-1 0 1))

mkspline x1_s = x1, cubic nknots(4)
regress y x1_s*, vce(robust)
```

```r
library(splines)

quadratic <- lm(y ~ x1 + I(x1^2), df)
spline <- lm(y ~ ns(x1, df = 3), df)
summary(quadratic)
summary(spline)
```

```python
import statsmodels.formula.api as smf

quadratic = smf.ols("y ~ x1 + I(x1**2)", df).fit(cov_type="HC1")
spline = smf.ols("y ~ cr(x1, df=3)", df).fit(cov_type="HC1")
print(quadratic.summary())
print(spline.summary())
```

## Joint tests and linear combinations
keywords: f test wald lincom restriction

```stata
regress y x1 x2 x3, vce(robust)
test x2 x3
test x1 = x2
lincom x1 + x2
```

```r
library(car)
library(sandwich)

m <- lm(y ~ x1 + x2 + x3, df)
V <- vcovHC(m, type = "HC1")
linearHypothesis(m, c("x2 = 0", "x3 = 0"), vcov. = V)
linearHypothesis(m, "x1 = x2", vcov. = V)
deltaMethod(m, "x1 + x2", vcov. = V)
```

```python
import statsmodels.formula.api as smf

m = smf.ols("y ~ x1 + x2 + x3", df).fit(cov_type="HC1")
print(m.f_test("x2 = 0, x3 = 0"))
print(m.f_test("x1 = x2"))
print(m.t_test("x1 + x2 = 0"))
```

## Delta method for nonlinear functions
keywords: nlcom ratio standard error

```stata
regress y x1 x2, vce(robust)
nlcom ratio: _b[x1] / _b[x2]
```

```r
library(car)
library(sandwich)

m <- lm(y ~ x1 + x2, df)
deltaMethod(m, "x1 / x2", vcov. = vcovHC(m, type = "HC1"))
```

```python
import numpy as np
import statsmodels.formula.api as smf

m = smf.ols("y ~ x1 + x2", df).fit(cov_type="HC1")
b1, b2 = m.params["x1"], m.params["x2"]
gradient = np.array([1 / b2, -b1 / b2**2])
V = m.cov_params().loc[["x1", "x2"], ["x1", "x2"]].to_numpy()
print(b1 / b2, np.sqrt(gradient @ V @ gradient))
```

## Fitted values and residuals
keywords: predict residual plot

```stata
regress y x1 x2
predict yhat, xb
predict e, residuals
scatter e yhat, yline(0)
```

```r
m <- lm(y ~ x1 + x2, df, na.action = na.exclude)
df$yhat <- fitted(m)
df$e <- resid(m)
plot(df$yhat, df$e)
abline(h = 0)
```

```python
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf

m = smf.ols("y ~ x1 + x2", df).fit()
df["yhat"] = m.predict(df)
df["e"] = df["y"] - df["yhat"]
plt.scatter(df["yhat"], df["e"], s=8)
plt.axhline(0, color="black")
plt.show()
```

## Regression diagnostics
keywords: vif multicollinearity breusch-pagan ramsey reset

```stata
regress y x1 x2 x3
estat vif
estat hettest
estat ovtest
```

```r
library(car)
library(lmtest)

m <- lm(y ~ x1 + x2 + x3, df)
vif(m)
bptest(m)
resettest(m)
```

```python
import statsmodels.formula.api as smf
from statsmodels.stats.diagnostic import het_breuschpagan, linear_reset
from statsmodels.stats.outliers_influence import variance_inflation_factor

m = smf.ols("y ~ x1 + x2 + x3", df).fit()
X = m.model.exog
for i, name in enumerate(m.model.exog_names[1:], start=1):
    print(name, variance_inflation_factor(X, i))
print("Breusch-Pagan p:", het_breuschpagan(m.resid, X)[1])
print(linear_reset(m, use_f=True))
```

## Run several specifications
keywords: loop controls robustness outcomes

```stata
* ssc install estout
local spec1 "x1"
local spec2 "x1 x2"
local spec3 "x1 x2 x3"

eststo clear
forvalues i = 1/3 {
    eststo m`i': regress y `spec`i'', vce(robust)
}
esttab, se keep(x1) mtitles
```

```r
library(fixest)

# sw0 / csw add controls one step at a time
models <- feols(y ~ x1 + csw0(x2, x3), df, vcov = "hetero")
etable(models)
```

```python
import pyfixest as pf

# csw0 adds controls one step at a time
models = pf.feols("y ~ x1 + csw0(x2, x3)", df, vcov="hetero")
print(pf.etable(models, type="df"))
```

## Coefficient plot
keywords: coefplot confidence intervals

```stata
* ssc install coefplot
regress y x1 x2 x3, vce(robust)
coefplot, drop(_cons) xline(0)
```

```r
library(fixest)

m <- feols(y ~ x1 + x2 + x3, df, vcov = "hetero")
coefplot(m, drop = "Constant")
```

```python
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf

m = smf.ols("y ~ x1 + x2 + x3", df).fit(cov_type="HC1")
ci = m.conf_int().drop("Intercept")
estimate = m.params.drop("Intercept")
plt.errorbar(estimate, estimate.index, xerr=[estimate - ci[0], ci[1] - estimate], fmt="o", capsize=3)
plt.axvline(0, color="gray", linestyle="--")
plt.show()
```

## Quantile regression
keywords: median qreg quantiles

```stata
qreg y x1 x2, quantile(0.5) vce(robust)
sqreg y x1 x2, quantiles(0.25 0.5 0.75) reps(200)
```

```r
library(quantreg)

m <- rq(y ~ x1 + x2, tau = c(0.25, 0.5, 0.75), data = df)
summary(m, se = "nid")
```

```python
import statsmodels.formula.api as smf

for q in [0.25, 0.5, 0.75]:
    m = smf.quantreg("y ~ x1 + x2", df).fit(q=q)
    print(q, m.params.round(3).to_dict())
```

## Oaxaca-Blinder decomposition
keywords: gap decomposition groups endowments

```stata
regress y x1 x2 if d == 1
matrix b1 = e(b)
quietly mean x1 x2 if d == 1
matrix X1 = e(b), 1

regress y x1 x2 if d == 0
matrix b0 = e(b)
quietly mean x1 x2 if d == 0
matrix X0 = e(b), 1

matrix explained = (X1 - X0) * b0'
matrix unexplained = X1 * (b1 - b0)'
display "Explained:   " explained[1,1]
display "Unexplained: " unexplained[1,1]
```

```r
m1 <- lm(y ~ x1 + x2, df, subset = d == 1)
m0 <- lm(y ~ x1 + x2, df, subset = d == 0)
X1 <- colMeans(model.matrix(m1))
X0 <- colMeans(model.matrix(m0))

c(explained = sum((X1 - X0) * coef(m0)),
  unexplained = sum(X1 * (coef(m1) - coef(m0))))
```

```python
import statsmodels.formula.api as smf

m1 = smf.ols("y ~ x1 + x2", df[df["d"] == 1]).fit()
m0 = smf.ols("y ~ x1 + x2", df[df["d"] == 0]).fit()
X1 = m1.model.exog.mean(axis=0)
X0 = m0.model.exog.mean(axis=0)

print("explained:", (X1 - X0) @ m0.params.to_numpy())
print("unexplained:", X1 @ (m1.params - m0.params).to_numpy())
```
