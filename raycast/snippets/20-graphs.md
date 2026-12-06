# Graphs

## Scatter plot with fitted line
keywords: twoway lfit ggplot regplot

```stata
twoway (scatter y x1, msize(small)) (lfitci y x1, fcolor(none)), legend(off)
```

```r
library(ggplot2)

ggplot(df, aes(x1, y)) +
  geom_point(alpha = 0.4) +
  geom_smooth(method = "lm") +
  theme_minimal()
```

```python
import matplotlib.pyplot as plt
import seaborn as sns

sns.regplot(data=df, x="x1", y="y", scatter_kws={"alpha": 0.4})
plt.show()
```

## Line chart of group means over time
keywords: trends time series plot treated control

```stata
preserve
    collapse (mean) y, by(year treat)
    twoway (connected y year if treat == 0) (connected y year if treat == 1), ///
        legend(order(1 "Control" 2 "Treated"))
restore
```

```r
library(dplyr)
library(ggplot2)

df %>%
  summarise(y = mean(y, na.rm = TRUE), .by = c(year, treat)) %>%
  ggplot(aes(year, y, color = factor(treat))) +
  geom_line() +
  geom_point() +
  theme_minimal()
```

```python
import matplotlib.pyplot as plt

df.groupby(["year", "treat"])["y"].mean().unstack().plot(marker="o")
plt.ylabel("Mean of y")
plt.show()
```

## Bar chart of means with confidence intervals
keywords: error bars groups

```stata
preserve
    collapse (mean) mean=y (semean) se=y, by(cat)
    gen lo = mean - 1.96 * se
    gen hi = mean + 1.96 * se
    twoway (bar mean cat, barwidth(0.6)) (rcap lo hi cat), legend(off) xlabel(1 2 3)
restore
```

```r
library(ggplot2)

ggplot(df, aes(factor(cat), y)) +
  stat_summary(fun = mean, geom = "col") +
  stat_summary(fun.data = mean_se, fun.args = list(mult = 1.96), geom = "errorbar", width = 0.2) +
  theme_minimal()
```

```python
import matplotlib.pyplot as plt

stats = df.groupby("cat")["y"].agg(["mean", "sem"])
plt.bar(stats.index.astype(str), stats["mean"], yerr=1.96 * stats["sem"], capsize=4)
plt.show()
```

## Histogram and density
keywords: distribution kdensity

```stata
histogram y, bin(30) kdensity
twoway (kdensity y if d == 1) (kdensity y if d == 0), legend(order(1 "d = 1" 2 "d = 0"))
```

```r
library(ggplot2)

ggplot(df, aes(y)) + geom_histogram(bins = 30)
ggplot(df, aes(y, fill = factor(d))) + geom_density(alpha = 0.4)
```

```python
import matplotlib.pyplot as plt
import seaborn as sns

sns.histplot(data=df, x="y", bins=30, kde=True)
plt.figure()
sns.kdeplot(data=df, x="y", hue="d", fill=True)
plt.show()
```

## Box plot by group
keywords: quartiles outliers

```stata
graph box y, over(cat)
```

```r
library(ggplot2)

ggplot(df, aes(factor(cat), y)) + geom_boxplot()
```

```python
import matplotlib.pyplot as plt
import seaborn as sns

sns.boxplot(data=df, x="cat", y="y")
plt.show()
```

## Binned scatter plot
keywords: binscatter quantile bins

```stata
* ssc install binscatter
binscatter y x1, nquantiles(20) controls(x2)
```

```r
library(dplyr)
library(ggplot2)

# Residualize on controls, add the mean back, then average within quantile bins
df %>%
  mutate(y_r = resid(lm(y ~ x2)) + mean(y), x_r = resid(lm(x1 ~ x2)) + mean(x1)) %>%
  mutate(bin = ntile(x_r, 20)) %>%
  summarise(x = mean(x_r), y = mean(y_r), .by = bin) %>%
  ggplot(aes(x, y)) +
  geom_point() +
  geom_smooth(method = "lm", se = FALSE)
```

```python
import matplotlib.pyplot as plt
import pandas as pd
import statsmodels.formula.api as smf

# Residualize on controls, add the mean back, then average within quantile bins
y_r = smf.ols("y ~ x2", df).fit().resid + df["y"].mean()
x_r = smf.ols("x1 ~ x2", df).fit().resid + df["x1"].mean()
bins = pd.qcut(x_r, 20, labels=False)
plt.scatter(x_r.groupby(bins).mean(), y_r.groupby(bins).mean())
plt.show()
```

## Small multiples
keywords: facet panels by

```stata
twoway (scatter y x1, msize(tiny)), by(cat)
```

```r
library(ggplot2)

ggplot(df, aes(x1, y)) + geom_point(size = 0.5) + facet_wrap(~cat)
```

```python
import matplotlib.pyplot as plt
import seaborn as sns

sns.relplot(data=df, x="x1", y="y", col="cat", height=3)
plt.show()
```

## Publication style and export
keywords: save pdf png labels theme

```stata
scatter y x1, ///
    title("Outcome and regressor") ytitle("Outcome") xtitle("Regressor") ///
    graphregion(color(white)) plotregion(color(white))
graph export "figure.pdf", replace
graph export "figure.png", width(2000) replace
```

```r
library(ggplot2)

p <- ggplot(df, aes(x1, y)) +
  geom_point() +
  labs(title = "Outcome and regressor", x = "Regressor", y = "Outcome") +
  theme_classic(base_size = 12)
ggsave("figure.pdf", p, width = 6, height = 4)
ggsave("figure.png", p, width = 6, height = 4, dpi = 300)
```

```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(df["x1"], df["y"], s=10)
ax.set(title="Outcome and regressor", xlabel="Regressor", ylabel="Outcome")
ax.spines[["top", "right"]].set_visible(False)
fig.tight_layout()
fig.savefig("figure.pdf")
fig.savefig("figure.png", dpi=300)
```
