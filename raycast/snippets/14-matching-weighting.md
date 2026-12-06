# Matching and Weighting

## Propensity score and overlap
keywords: common support logit

```stata
logit d x1 x2 x3
predict pscore, pr

twoway (kdensity pscore if d == 1) (kdensity pscore if d == 0), ///
    legend(order(1 "Treated" 2 "Control"))
```

```r
library(ggplot2)

df$pscore <- fitted(glm(d ~ x1 + x2 + x3, data = df, family = binomial))
ggplot(df, aes(pscore, fill = factor(d))) + geom_density(alpha = 0.4)
```

```python
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf

df["pscore"] = smf.logit("d ~ x1 + x2 + x3", df).fit(disp=False).predict(df)
for value, group in df.groupby("d"):
    plt.hist(group["pscore"], bins=30, alpha=0.5, density=True, label=f"d = {value}")
plt.legend()
plt.show()
```

## Nearest-neighbor propensity score matching
keywords: psm att matchit

```stata
teffects psmatch (y) (d x1 x2 x3), atet
tebalance summarize
```

```r
library(MatchIt)
library(marginaleffects)

match <- matchit(d ~ x1 + x2 + x3, data = df, method = "nearest", distance = "glm", replace = TRUE)
summary(match)
matched <- match.data(match)

fit <- lm(y ~ d * (x1 + x2 + x3), data = matched, weights = weights)
avg_comparisons(fit, variables = "d", vcov = "HC3", newdata = subset(matched, d == 1), wts = "weights")
```

```python
import numpy as np
import statsmodels.formula.api as smf
from sklearn.neighbors import NearestNeighbors

# ATT with one neighbor, with replacement. Bootstrap is not valid for matching standard errors.
df["pscore"] = smf.logit("d ~ x1 + x2 + x3", df).fit(disp=False).predict(df)
treated, control = df[df["d"] == 1], df[df["d"] == 0]
nn = NearestNeighbors(n_neighbors=1).fit(control[["pscore"]])
_, index = nn.kneighbors(treated[["pscore"]])
att = np.mean(treated["y"].to_numpy() - control["y"].to_numpy()[index[:, 0]])
print("ATT:", att)
```

## Inverse probability weighting
keywords: ipw ate att

```stata
teffects ipw (y) (d x1 x2 x3), ate
teffects ipw (y) (d x1 x2 x3), atet
```

```r
library(WeightIt)

w_ate <- weightit(d ~ x1 + x2 + x3, data = df, method = "glm", estimand = "ATE")
fit <- lm_weightit(y ~ d, data = df, weightit = w_ate)
summary(fit)
```

```python
import numpy as np
import statsmodels.formula.api as smf

p = smf.logit("d ~ x1 + x2 + x3", df).fit(disp=False).predict(df)
treated = np.sum(df["d"] * df["y"] / p) / np.sum(df["d"] / p)
control = np.sum((1 - df["d"]) * df["y"] / (1 - p)) / np.sum((1 - df["d"]) / (1 - p))
print("ATE:", treated - control)
```

## Doubly robust (AIPW)
keywords: augmented ipw regression adjustment

```stata
teffects aipw (y x1 x2 x3) (d x1 x2 x3), ate
teffects ipwra (y x1 x2 x3) (d x1 x2 x3), atet
```

```r
p <- fitted(glm(d ~ x1 + x2 + x3, data = df, family = binomial))
mu1 <- predict(lm(y ~ x1 + x2 + x3, data = df, subset = d == 1), newdata = df)
mu0 <- predict(lm(y ~ x1 + x2 + x3, data = df, subset = d == 0), newdata = df)

score <- mu1 - mu0 + df$d * (df$y - mu1) / p - (1 - df$d) * (df$y - mu0) / (1 - p)
c(ate = mean(score), se = sd(score) / sqrt(length(score)))
```

```python
import numpy as np
import statsmodels.formula.api as smf

p = smf.logit("d ~ x1 + x2 + x3", df).fit(disp=False).predict(df)
mu1 = smf.ols("y ~ x1 + x2 + x3", df[df["d"] == 1]).fit().predict(df)
mu0 = smf.ols("y ~ x1 + x2 + x3", df[df["d"] == 0]).fit().predict(df)

score = mu1 - mu0 + df["d"] * (df["y"] - mu1) / p - (1 - df["d"]) * (df["y"] - mu0) / (1 - p)
print("ATE:", score.mean(), "se:", score.std() / np.sqrt(len(score)))
```

## Balance after weighting
keywords: standardized mean difference cobalt

```stata
teffects ipw (y) (d x1 x2 x3)
tebalance summarize
```

```r
library(WeightIt)
library(cobalt)

w_ate <- weightit(d ~ x1 + x2 + x3, data = df, method = "glm", estimand = "ATE")
bal.tab(w_ate, un = TRUE, thresholds = c(m = 0.1))
love.plot(w_ate)
```

```python
import numpy as np
import statsmodels.formula.api as smf

p = smf.logit("d ~ x1 + x2 + x3", df).fit(disp=False).predict(df)
w = np.where(df["d"] == 1, 1 / p, 1 / (1 - p))
for v in ["x1", "x2", "x3"]:
    t, c = df["d"] == 1, df["d"] == 0
    pooled = np.sqrt((df.loc[t, v].var() + df.loc[c, v].var()) / 2)
    raw = (df.loc[t, v].mean() - df.loc[c, v].mean()) / pooled
    weighted = (np.average(df.loc[t, v], weights=w[t]) - np.average(df.loc[c, v], weights=w[c])) / pooled
    print(f"{v}: raw {raw:.3f}, weighted {weighted:.3f}")
```
