# Synthetic Control

## Synthetic control
keywords: abadie donor pool comparative case study

```stata
* ssc install synth
* Unit 1 is treated from 2008. Needs a balanced panel.
tsset id year
synth y x1 y(2001) y(2004) y(2007), trunit(1) trperiod(2008) figure
```

```r
library(Synth)

# Unit 1 is treated from 2008. Needs a balanced panel and a numeric id.
prep <- dataprep(
  foo = as.data.frame(df), predictors = "x1",
  special.predictors = list(list("y", 2001, "mean"), list("y", 2004, "mean"), list("y", 2007, "mean")),
  dependent = "y", unit.variable = "id", time.variable = "year",
  treatment.identifier = 1, controls.identifier = setdiff(unique(df$id), 1),
  time.predictors.prior = 2001:2007, time.optimize.ssr = 2001:2007, time.plot = sort(unique(df$year))
)
fit <- synth(prep)
path.plot(fit, prep, tr.intake = 2008)
gaps.plot(fit, prep, tr.intake = 2008)
```

```python
import numpy as np
from scipy.optimize import minimize

# Unit 1 is treated from 2008. Weights match pre-treatment outcomes only.
wide = df.pivot(index="year", columns="id", values="y")
pre = wide.index < 2008
target, donors = wide[1], wide.drop(columns=1)

n = donors.shape[1]
result = minimize(
    lambda w: np.sum((target[pre] - donors[pre] @ w) ** 2),
    x0=np.full(n, 1 / n),
    bounds=[(0, 1)] * n,
    constraints={"type": "eq", "fun": lambda w: w.sum() - 1},
    method="SLSQP",
)
gap = target - donors @ result.x
print(gap)
```

## Synthetic difference-in-differences
keywords: sdid arkhangelsky

```stata
* ssc install sdid
* treated_sc: 1 for the treated unit in treated years. Needs a balanced panel and 2+ treated units for bootstrap.
sdid y id year treated_sc, vce(placebo) reps(100) graph
```
