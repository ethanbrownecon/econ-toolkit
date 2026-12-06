# Tables and Tests

## Summary statistics table to LaTeX
keywords: export descriptive esttab datasummary

```stata
* ssc install estout
estpost summarize y x1 x2
esttab using "summary.tex", replace booktabs nomtitle nonumber noobs ///
    cells("count mean(fmt(3)) sd(fmt(3)) min(fmt(3)) max(fmt(3))")
```

```r
library(modelsummary)

datasummary(y + x1 + x2 ~ N + Mean + SD + Min + Max, data = df,
            output = "summary.tex")
```

```python
# to_latex needs jinja2: pip install jinja2
table = df[["y", "x1", "x2"]].describe().T[["count", "mean", "std", "min", "max"]]
with open("summary.tex", "w") as f:
    f.write(table.to_latex(float_format="%.3f"))
```

## Balance table by treatment
keywords: covariates difference means randomization

```stata
foreach v of varlist x1 x2 x3 {
    quietly regress `v' d, vce(robust)
    display "`v'" _col(12) "control " %8.3f _b[_cons] "  difference " %8.3f _b[d] "  se " %6.3f _se[d]
}
```

```r
rows <- lapply(c("x1", "x2", "x3"), function(v) {
  test <- t.test(df[[v]][df$d == 1], df[[v]][df$d == 0])
  data.frame(variable = v, treated = test$estimate[[1]], control = test$estimate[[2]],
             difference = unname(test$estimate[1] - test$estimate[2]), p = test$p.value)
})
print(do.call(rbind, rows))
```

```python
import pandas as pd
from scipy import stats

rows = []
for v in ["x1", "x2", "x3"]:
    treated, control = df.loc[df["d"] == 1, v].dropna(), df.loc[df["d"] == 0, v].dropna()
    test = stats.ttest_ind(treated, control, equal_var=False)
    rows.append({"variable": v, "treated": treated.mean(), "control": control.mean(),
                 "difference": treated.mean() - control.mean(), "p": test.pvalue})
print(pd.DataFrame(rows))
```

## t-tests
keywords: difference means paired one sample

```stata
ttest y, by(d) unequal
ttest y == 0
ttest x1 == x2
```

```r
t.test(y ~ d, data = df)
t.test(df$y, mu = 0)
t.test(df$x1, df$x2, paired = TRUE)
```

```python
from scipy import stats

print(stats.ttest_ind(df.loc[df["d"] == 1, "y"], df.loc[df["d"] == 0, "y"], equal_var=False))
print(stats.ttest_1samp(df["y"], 0))
print(stats.ttest_rel(df["x1"], df["x2"]))
```

## Nonparametric and association tests
keywords: chi-square ranksum mann-whitney kolmogorov

```stata
tabulate cat d, chi2 exact
ranksum y, by(d)
ksmirnov y, by(d)
```

```r
chisq.test(table(df$cat, df$d))
wilcox.test(y ~ d, data = df)
ks.test(df$y[df$d == 1], df$y[df$d == 0])
```

```python
import pandas as pd
from scipy import stats

print(stats.chi2_contingency(pd.crosstab(df["cat"], df["d"])))
treated, control = df.loc[df["d"] == 1, "y"], df.loc[df["d"] == 0, "y"]
print(stats.mannwhitneyu(treated, control))
print(stats.ks_2samp(treated, control))
```

## Regression table to LaTeX
keywords: export esttab etable stars

```stata
* ssc install estout
eststo clear
eststo: regress y x1, vce(robust)
eststo: regress y x1 x2, vce(robust)
esttab using "regressions.tex", replace booktabs label ///
    se star(* 0.10 ** 0.05 *** 0.01) stats(N r2, labels("Observations" "R-squared"))
```

```r
library(fixest)

m1 <- feols(y ~ x1, df, vcov = "hetero")
m2 <- feols(y ~ x1 + x2, df, vcov = "hetero")
etable(m1, m2, tex = TRUE, file = "regressions.tex", replace = TRUE)
```

```python
import pyfixest as pf

m1 = pf.feols("y ~ x1", df, vcov="hetero")
m2 = pf.feols("y ~ x1 + x2", df, vcov="hetero")
with open("regressions.tex", "w") as f:
    f.write(pf.etable([m1, m2], type="tex"))
```
