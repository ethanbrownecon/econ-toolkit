# Python

## Help and setup

### help
Show documentation for any object.
ref: functions#help
run: no
```python
help(pd.merge)
dir(df)          # list attributes and methods
```

### pip install
Install packages, from a terminal.
ref: https://pip.pypa.io/en/stable/cli/pip_install/
run: no
```python
# In a terminal, not in Python:
#   pip install pandas statsmodels pyfixest
#   pip install --upgrade pandas
```

### import
Load libraries under their usual short names.
ref: https://docs.python.org/3/reference/simple_stmts.html#import
```python
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
```

### os.getcwd
Show or change the working folder.
ref: os#os.getcwd
```python
import os
print(os.getcwd())
os.makedirs("output", exist_ok=True)
```

### pathlib
Work with file paths.
ref: pathlib
keywords: glob list files
```python
from pathlib import Path
files = sorted(Path("monthly").glob("*.csv"))
out = Path("output") / "table.tex"
```

### random seed
Make random results reproducible.
ref: https://numpy.org/doc/stable/reference/random/generator.html
```python
rng = np.random.default_rng(12345)
```

## Load and save

### read_csv
Read a CSV file.
ref: pandas.read_csv
```python
data = pd.read_csv("data.csv")
pd.read_csv("data.csv", usecols=["id", "year", "y"], nrows=100)
pd.read_csv("ts.csv", parse_dates=["date"])
```

### to_csv
Write a CSV file.
ref: pandas.DataFrame.to_csv
```python
df.to_csv("out.csv", index=False)
```

### read_excel
Read an Excel sheet.
ref: pandas.read_excel
```python
pd.read_excel("data.xlsx", sheet_name="Sheet1")
```

### to_excel
Write an Excel file.
ref: pandas.DataFrame.to_excel
```python
df.to_excel("out.xlsx", index=False)
```

### read_stata
Read a Stata dataset.
ref: pandas.read_stata
```python
data = pd.read_stata("data.dta")
```

### to_stata
Write a Stata dataset.
ref: pandas.DataFrame.to_stata
```python
df.to_stata("out.dta", write_index=False)
```

### to_parquet and read_parquet
Fast, compact files that keep column types.
ref: pandas.DataFrame.to_parquet
run: no
```python
df.to_parquet("data.parquet")
df = pd.read_parquet("data.parquet")
```

### concat many files
Read every file in a folder into one table.
ref: pandas.concat
keywords: folder loop stack
```python
from pathlib import Path
frames = [pd.read_csv(f).assign(source=f.stem) for f in sorted(Path("monthly").glob("*.csv"))]
combined = pd.concat(frames, ignore_index=True)
```

## Look at data

### head and tail
First or last rows.
ref: pandas.DataFrame.head
```python
print(df.head(10))
print(df.tail())
```

### info
Column types, non-missing counts and memory use.
ref: pandas.DataFrame.info
```python
df.info()
```

### describe
Summary statistics.
ref: pandas.DataFrame.describe
```python
print(df.describe())
print(df["y"].describe(percentiles=[0.01, 0.5, 0.99]))
```

### shape, columns, dtypes
Size, names and types.
ref: pandas.DataFrame.shape
```python
print(df.shape)
print(df.columns.tolist())
print(df.dtypes)
```

### isna
Count missing values.
alias: isnull
ref: pandas.DataFrame.isna
keywords: missing null
```python
print(df.isna().sum())
print(df["y_sel"].isna().mean())
```

### duplicated
Find or drop repeated rows.
ref: pandas.DataFrame.duplicated
keywords: drop_duplicates
```python
print(df.duplicated(["id", "year"]).sum())
df = df.drop_duplicates(["id", "year"])
```

### value_counts
Frequency of each value.
ref: pandas.Series.value_counts
keywords: tabulate
```python
print(df["cat"].value_counts(dropna=False))
print(df["cat"].value_counts(normalize=True))
```

### unique and nunique
Distinct values and how many.
ref: pandas.Series.nunique
```python
print(df["year"].unique())
print(df["id"].nunique())
```

### sample
Random rows.
ref: pandas.DataFrame.sample
```python
print(df.sample(5, random_state=1))
```

### assert
Stop if a check fails.
ref: https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement
```python
assert df["year"].between(2001, 2010).all()
assert not df.duplicated(["id", "year"]).any()
```

## Create and change variables

### assign
Add columns and return a new table.
ref: pandas.DataFrame.assign
keywords: generate mutate new variable
```python
df = df.assign(x1sq=df["x1"] ** 2, high=(df["y"] > 1).astype(int))
df["total"] = df[["x1", "x2", "x3"]].sum(axis=1)
```

### loc
Select or change rows and columns by label and condition.
ref: pandas.DataFrame.loc
```python
df.loc[df["x1"] > 3, "x1"] = np.nan
subset = df.loc[(df["year"] > 2005) & (df["d"] == 1), ["id", "y"]]
```

### iloc
Select by position.
ref: pandas.DataFrame.iloc
```python
first_rows = df.iloc[:10, :3]
```

### query
Filter rows with a readable expression.
ref: pandas.DataFrame.query
keywords: filter keep
```python
recent = df.query("year >= 2005 and g in [1, 2, 3]")
```

### np.where and np.select
If-else logic for whole columns.
ref: numpy.select
keywords: case when conditions
```python
df["sign"] = np.where(df["y"] > 0, "positive", "other")
df["size"] = np.select([df["x1"] < -1, df["x1"] > 1], ["low", "high"], default="middle")
```

### np.log
Logs and other math on columns.
ref: numpy.log
keywords: exp sqrt log1p
```python
df["ly"] = np.log(df["y"].where(df["y"] > 0))
df["lc"] = np.log1p(df["count"])
```

### rename
Rename columns.
ref: pandas.DataFrame.rename
```python
df = df.rename(columns={"x1": "income", "x2": "age"})
df.columns = df.columns.str.lower()
```

### drop
Remove columns or rows.
ref: pandas.DataFrame.drop
```python
df = df.drop(columns=["x3"])
df = df.drop(index=df.index[df["year"] < 2002])
```

### sort_values
Sort rows.
ref: pandas.DataFrame.sort_values
```python
df = df.sort_values(["g", "y"], ascending=[True, False])
```

### groupby transform
Group statistics written back to every row.
ref: pandas.api.typing.DataFrameGroupBy.transform
keywords: egen mean by group demean
```python
df["mean_y"] = df.groupby("g")["y"].transform("mean")
df["dev"] = df["y"] - df["mean_y"]
```

### shift and diff
Lags, leads and differences within units.
ref: pandas.api.typing.DataFrameGroupBy.shift
keywords: lag lead panel
```python
df = df.sort_values(["id", "year"])
df["lag_y"] = df.groupby("id")["y"].shift(1)
df["lead_y"] = df.groupby("id")["y"].shift(-1)
df["dy"] = df.groupby("id")["y"].diff()
```

### cumsum and rank
Running totals and ranks.
ref: pandas.api.typing.DataFrameGroupBy.cumsum
```python
df["running"] = df.groupby("id")["y"].cumsum()
df["rank"] = df.groupby("year")["y"].rank(ascending=False)
df["obs"] = df.groupby("id").cumcount() + 1
```

### rolling
Moving averages and other windows.
ref: pandas.DataFrame.rolling
keywords: moving average
```python
df = df.sort_values(["id", "year"])
df["ma3"] = df.groupby("id")["y"].transform(lambda s: s.rolling(3).mean())
```

### qcut and cut
Quantile groups or fixed bins.
ref: pandas.qcut
keywords: quartile decile
```python
df["quartile"] = pd.qcut(df["x1"], 4, labels=False) + 1
df["bin"] = pd.cut(df["x1"], bins=[-np.inf, -1, 0, 1, np.inf])
```

### clip to winsorize
Cap extreme values at percentiles.
ref: pandas.Series.clip
keywords: outliers trim
```python
low, high = df["y"].quantile([0.01, 0.99])
df["y_w"] = df["y"].clip(low, high)
```

### map and replace
Recode values.
ref: pandas.Series.map
```python
df["label"] = df["cat"].map({1: "low", 2: "mid", 3: "high"})
df["d"] = df["d"].replace({0: 2})
```

### astype
Change a column's type.
ref: pandas.DataFrame.astype
keywords: categorical convert
```python
df["cat"] = df["cat"].astype("category")
df["id_text"] = df["id"].astype(str)
```

### to_numeric
Convert text to numbers.
ref: pandas.to_numeric
keywords: destring
```python
clean = df["value_str"].str.replace(r"[$,]", "", regex=True)
df["value"] = pd.to_numeric(clean, errors="coerce")
```

### fillna and dropna
Fill or remove missing values.
ref: pandas.DataFrame.fillna
```python
df["y_sel"] = df["y_sel"].fillna(0)
df = df.dropna(subset=["y", "x1"])
df["filled"] = df.groupby("id")["y"].ffill()
```

### get_dummies
Create indicator columns.
ref: pandas.get_dummies
keywords: dummy one hot
```python
dummies = pd.get_dummies(df["cat"], prefix="cat", drop_first=True, dtype=int)
df = df.join(dummies)
```

### apply
Run your own function on each value or row. Slower than built-in methods.
ref: pandas.DataFrame.apply
```python
df["both"] = df.apply(lambda row: row["x1"] + row["x2"], axis=1)
```

## Strings and dates

### str.contains
Test for a pattern in text.
ref: pandas.Series.str.contains
```python
print(df["name"].str.contains("Lee", na=False).sum())
```

### str.replace
Replace text, optionally with regular expressions.
ref: pandas.Series.str.replace
```python
df["nodash"] = df["date_str"].str.replace("-", "", regex=False)
```

### str.extract
Pull out parts that match a pattern.
ref: pandas.Series.str.extract
```python
df["yr"] = df["date_str"].str.extract(r"^(\d{4})", expand=False)
```

### str.strip and case
Clean spaces and change case.
ref: pandas.Series.str.strip
keywords: lower upper title
```python
df["clean"] = df["name"].str.strip().str.replace(r"\s+", " ", regex=True).str.title()
```

### str.split
Split text into columns.
ref: pandas.Series.str.split
```python
parts = df["date_str"].str.split("-", expand=True)
```

### f-string
Put values inside text, with number formatting.
ref: https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals
```python
print(f"Mean = {df['y'].mean():.3f}, N = {len(df):,}")
```

### to_datetime
Convert text to dates.
ref: pandas.to_datetime
```python
df["day"] = pd.to_datetime(df["date_str"], format="%Y-%m-%d")
```

### dt accessor
Year, month, quarter and other date parts.
ref: pandas.Series.dt.year
keywords: month weekday period
```python
day = pd.to_datetime(df["date_str"])
df["year_part"] = day.dt.year
df["month"] = day.dt.month
df["quarter"] = day.dt.to_period("Q")
```

### date_range
Build a sequence of dates.
ref: pandas.date_range
```python
months = pd.date_range("2000-01-01", periods=24, freq="MS")
```

### resample
Change the frequency of a time series.
ref: pandas.DataFrame.resample
keywords: monthly quarterly aggregate
```python
series = pd.read_csv("ts.csv", parse_dates=["date"]).set_index("date")
quarterly = series.resample("QS").mean()
```

## Combine and reshape

### merge
Join tables on keys.
ref: pandas.merge
keywords: join left inner outer
```python
groups = pd.read_csv("groups.csv")
merged = df.merge(groups, on="g", how="left", validate="many_to_one", indicator=True)
print(merged["_merge"].value_counts())
```

### concat
Stack tables or put them side by side.
ref: pandas.concat
keywords: append rbind
```python
stacked = pd.concat([df.head(), df.tail()], ignore_index=True)
side = pd.concat([df["id"], df["y"]], axis=1)
```

### merge_asof
Match each row to the nearest earlier value, such as the last price.
ref: pandas.merge_asof
```python
left = pd.DataFrame({"t": [2, 5, 9]})
right = pd.DataFrame({"t": [1, 4, 8], "price": [10, 11, 12]})
print(pd.merge_asof(left, right, on="t"))
```

### melt
Turn columns into rows.
ref: pandas.melt
keywords: reshape long
```python
wide = pd.read_csv("wide.csv")
long = wide.melt(id_vars="id", var_name="year", value_name="inc")
long["year"] = long["year"].str.removeprefix("inc").astype(int)
```

### wide_to_long
Reshape columns that share a prefix.
ref: pandas.wide_to_long
```python
wide = pd.read_csv("wide.csv")
long = pd.wide_to_long(wide, stubnames="inc", i="id", j="year").reset_index()
```

### pivot
Turn rows into columns.
ref: pandas.DataFrame.pivot
keywords: reshape wide
```python
wide = df.pivot(index="id", columns="year", values="y")
```

### pivot_table
Cross-tabulation with a summary function.
ref: pandas.pivot_table
```python
print(df.pivot_table(values="y", index="cat", columns="d", aggfunc="mean"))
```

### set_index and reset_index
Move columns to the row index and back.
ref: pandas.DataFrame.set_index
```python
panel = df.set_index(["id", "year"]).sort_index()
flat = panel.reset_index()
```

## Summarize and tabulate

### groupby agg
One row of statistics per group.
alias: aggregate
ref: pandas.api.typing.DataFrameGroupBy.aggregate
keywords: collapse summarise
```python
out = df.groupby(["g", "year"], as_index=False).agg(
    mean_y=("y", "mean"), sd_y=("y", "std"), n=("y", "size")
)
```

### crosstab
Frequency table of two variables.
ref: pandas.crosstab
```python
print(pd.crosstab(df["cat"], df["d"], normalize="index", margins=True))
```

### mean, median, std
Basic statistics. Missing values are skipped.
ref: pandas.DataFrame.mean
```python
print(df["y"].mean(), df["y"].median(), df["y"].std(), df["y"].var())
print(np.average(df["y"], weights=df["w"]))
```

### corr
Correlation matrix.
ref: pandas.DataFrame.corr
```python
print(df[["y", "x1", "x2"]].corr())
```

### quantile
Percentiles.
ref: pandas.DataFrame.quantile
```python
print(df[["y", "x1"]].quantile([0.1, 0.5, 0.9]))
```

## Hypothesis tests

### ttest_ind
Compare two means.
ref: scipy.stats.ttest_ind
```python
from scipy import stats
a = df.loc[df["treat"] == 1, "y"]
b = df.loc[df["treat"] == 0, "y"]
print(stats.ttest_ind(a, b, equal_var=False))
```

### ttest_1samp and ttest_rel
One-sample and paired t-tests.
ref: scipy.stats.ttest_1samp
```python
from scipy import stats
print(stats.ttest_1samp(df["y"], popmean=0))
print(stats.ttest_rel(df["x1"], df["x2"]))
```

### chi2_contingency
Test independence in a table.
ref: scipy.stats.chi2_contingency
keywords: fisher
```python
from scipy import stats
print(stats.chi2_contingency(pd.crosstab(df["cat"], df["d"])))
```

### mannwhitneyu
Rank-based comparison of two groups.
ref: scipy.stats.mannwhitneyu
```python
from scipy import stats
print(stats.mannwhitneyu(df.loc[df["treat"] == 1, "y"], df.loc[df["treat"] == 0, "y"]))
```

### f_oneway
One-way analysis of variance.
ref: scipy.stats.f_oneway
```python
from scipy import stats
print(stats.f_oneway(*[part["y"] for _, part in df.groupby("cat")]))
```

### ks_2samp
Compare two distributions.
ref: scipy.stats.ks_2samp
```python
from scipy import stats
print(stats.ks_2samp(df.loc[df["treat"] == 1, "y"], df.loc[df["treat"] == 0, "y"]))
```

### shapiro
Test for normality.
ref: scipy.stats.shapiro
```python
from scipy import stats
print(stats.shapiro(df["y"]))
```

### power analysis
Sample size and power for comparing means.
ref: statsmodels.stats.power.TTestIndPower
keywords: sample size mde
```python
from statsmodels.stats.power import TTestIndPower
power = TTestIndPower()
print(power.solve_power(effect_size=0.2, power=0.8, alpha=0.05))   # n per group
```

## Regression

### smf.ols
Ordinary least squares with a formula.
ref: statsmodels.formula.api.ols
keywords: linear regression
```python
import statsmodels.formula.api as smf
m = smf.ols("y ~ x1 + x2 + C(year)", data=df).fit(cov_type="HC1")
print(m.summary())
smf.ols("y ~ x1 * x2 + I(x1**2)", data=df).fit()   # interaction and square
```

### clustered standard errors
Cluster-robust errors in statsmodels.
ref: statsmodels.regression.linear_model.OLSResults.get_robustcov_results
keywords: cluster robust
```python
import statsmodels.formula.api as smf
m = smf.ols("y ~ x1 + x2", data=df).fit(cov_type="cluster", cov_kwds={"groups": df["id"]})
print(m.bse)
```

### sm.OLS
OLS from arrays or columns, without a formula.
ref: statsmodels.regression.linear_model.OLS
```python
import statsmodels.api as sm
X = sm.add_constant(df[["x1", "x2"]])
m = sm.OLS(df["y"], X).fit()
```

### smf.wls
Weighted least squares.
ref: statsmodels.formula.api.wls
```python
import statsmodels.formula.api as smf
m = smf.wls("y ~ x1", data=df, weights=df["w"]).fit()
```

### pf.feols
Fast OLS with fixed effects.
ref: https://pyfixest.org/reference/estimation.api.feols.feols.html
keywords: fixed effects cluster
```python
import pyfixest as pf
m = pf.feols("y ~ x1 + x2 | id + year", data=df, vcov={"CRV1": "id"})
print(m.summary())
```

### pf.fepois
Poisson regression with fixed effects.
ref: https://pyfixest.org/reference/estimation.api.fepois.fepois.html
keywords: gravity ppml
```python
import pyfixest as pf
m = pf.fepois("count ~ x1 | year", data=df, vcov={"CRV1": "id"})
print(m.tidy())
```

### smf.logit
Logit regression.
ref: statsmodels.formula.api.logit
```python
import statsmodels.formula.api as smf
m = smf.logit("b ~ x1 + x2", data=df).fit()
print(m.get_margeff().summary())   # average marginal effects
print(np.exp(m.params))            # odds ratios
```

### smf.probit
Probit regression.
ref: statsmodels.formula.api.probit
```python
import statsmodels.formula.api as smf
m = smf.probit("b ~ x1 + x2", data=df).fit()
```

### smf.poisson
Poisson regression for counts.
ref: statsmodels.formula.api.poisson
```python
import statsmodels.formula.api as smf
m = smf.poisson("count ~ x1", data=df).fit(cov_type="HC1")
```

### smf.glm
Generalized linear models with any family.
ref: statsmodels.formula.api.glm
keywords: negative binomial
```python
import statsmodels.api as sm
import statsmodels.formula.api as smf
m = smf.glm("count ~ x1", data=df, family=sm.families.NegativeBinomial()).fit()
```

### smf.mnlogit
Multinomial logit.
ref: statsmodels.formula.api.mnlogit
```python
import statsmodels.formula.api as smf
m = smf.mnlogit("cat ~ x1 + x2", data=df).fit()
```

### OrderedModel
Ordered logit or probit.
ref: statsmodels.miscmodels.ordinal_model.OrderedModel
```python
from statsmodels.miscmodels.ordinal_model import OrderedModel
m = OrderedModel(df["ord"], df[["x1", "x2"]], distr="logit").fit(method="bfgs", disp=False)
```

### smf.quantreg
Quantile regression.
ref: statsmodels.formula.api.quantreg
```python
import statsmodels.formula.api as smf
m = smf.quantreg("y ~ x1 + x2", data=df).fit(q=0.5)
```

### PHReg
Cox proportional hazards model.
ref: statsmodels.duration.hazard_regression.PHReg
keywords: survival duration
```python
import statsmodels.formula.api as smf
m = smf.phreg("duration ~ x1 + x2", data=df, status=df["event"]).fit()
```

## Panel and causal inference

### PanelOLS
Panel fixed effects with linearmodels.
ref: https://bashtage.github.io/linearmodels/panel/panel/linearmodels.panel.model.PanelOLS.html
```python
from linearmodels.panel import PanelOLS
panel = df.set_index(["id", "year"])
m = PanelOLS.from_formula("y ~ x1 + x2 + EntityEffects + TimeEffects", data=panel)
print(m.fit(cov_type="clustered", cluster_entity=True))
```

### RandomEffects
Panel random effects.
ref: https://bashtage.github.io/linearmodels/panel/panel/linearmodels.panel.model.RandomEffects.html
```python
from linearmodels.panel import RandomEffects
panel = df.set_index(["id", "year"])
m = RandomEffects.from_formula("y ~ 1 + x1 + x2", data=panel).fit()
```

### IV2SLS
Two-stage least squares.
ref: https://bashtage.github.io/linearmodels/iv/iv/linearmodels.iv.model.IV2SLS.html
keywords: instrumental variables
```python
from linearmodels.iv import IV2SLS
m = IV2SLS.from_formula("y ~ 1 + x1 + [d ~ z + z2]", data=df).fit(cov_type="robust")
print(m.first_stage)
print(m.sargan)
```

### feols with instruments
IV with fixed effects in pyfixest.
ref: https://pyfixest.org/reference/estimation.api.feols.feols.html
keywords: iv 2sls
```python
import pyfixest as pf
m = pf.feols("y ~ x1 | id + year | d ~ z", data=df, vcov={"CRV1": "id"})
```

### event study
Interact time with treatment around a reference year.
ref: https://pyfixest.org/reference/estimation.api.feols.feols.html
keywords: did leads lags
```python
import pyfixest as pf
m = pf.feols("y ~ i(year, treat, ref=2005) | id + year", data=df, vcov={"CRV1": "id"})
m.iplot()
```

### rdrobust
Regression discontinuity estimates.
ref: https://rdpackages.github.io/rdrobust/
keywords: rdd cutoff
```python
from rdrobust import rdrobust, rdplot
print(rdrobust(y=df["y"], x=df["score"], c=0))
rdplot(y=df["y"], x=df["score"], c=0)
```

### NearestNeighbors for matching
Nearest-neighbor matching on a propensity score.
ref: sklearn.neighbors.NearestNeighbors
keywords: propensity score matching att
```python
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import NearestNeighbors
X = df[["x1", "x2"]]
p = LogisticRegression(C=np.inf).fit(X, df["d"]).predict_proba(X)[:, 1]
treated, control = df["d"] == 1, df["d"] == 0
nn = NearestNeighbors(n_neighbors=1).fit(p[control].reshape(-1, 1))
match = nn.kneighbors(p[treated].reshape(-1, 1), return_distance=False)[:, 0]
att = (df.loc[treated, "y"].to_numpy() - df.loc[control, "y"].to_numpy()[match]).mean()
```

## After estimation

### params, bse, pvalues
Pull numbers out of a fitted model.
ref: statsmodels.regression.linear_model.RegressionResults
```python
import statsmodels.formula.api as smf
m = smf.ols("y ~ x1 + x2", data=df).fit()
print(m.params, m.bse, m.pvalues, m.conf_int(), m.rsquared, m.nobs)
```

### predict and resid
Fitted values and residuals.
ref: statsmodels.regression.linear_model.OLS.predict
```python
import statsmodels.formula.api as smf
m = smf.ols("y ~ x1 + x2", data=df).fit()
df["yhat"] = m.fittedvalues
df["e"] = m.resid
print(m.predict(pd.DataFrame({"x1": [0], "x2": [1]})))
```

### wald_test
Joint and linear restriction tests.
ref: statsmodels.regression.linear_model.OLSResults.wald_test
keywords: f test
```python
import statsmodels.formula.api as smf
m = smf.ols("y ~ x1 + x2 + x3", data=df).fit(cov_type="HC1")
print(m.wald_test("x1 = 0, x2 = 0", use_f=True, scalar=True))
print(m.t_test("x1 - x2 = 0"))
```

### anova_lm
Compare nested models.
ref: statsmodels.stats.anova.anova_lm
```python
import statsmodels.formula.api as smf
from statsmodels.stats.anova import anova_lm
small = smf.ols("y ~ x1", data=df).fit()
full = smf.ols("y ~ x1 + x2 + x3", data=df).fit()
print(anova_lm(small, full))
```

### variance_inflation_factor
Check collinearity.
ref: statsmodels.stats.outliers_influence.variance_inflation_factor
keywords: vif
```python
import statsmodels.api as sm
from statsmodels.stats.outliers_influence import variance_inflation_factor
X = sm.add_constant(df[["x1", "x2", "x3"]]).to_numpy()
print([variance_inflation_factor(X, i) for i in range(1, X.shape[1])])
```

### het_breuschpagan
Test for heteroskedasticity.
ref: statsmodels.stats.diagnostic.het_breuschpagan
```python
import statsmodels.formula.api as smf
from statsmodels.stats.diagnostic import het_breuschpagan
m = smf.ols("y ~ x1 + x2", data=df).fit()
print(het_breuschpagan(m.resid, m.model.exog))
```

### aic and bic
Information criteria.
ref: statsmodels.regression.linear_model.RegressionResults
```python
import statsmodels.formula.api as smf
m = smf.ols("y ~ x1", data=df).fit()
print(m.aic, m.bic)
```

## Tables and export

### summary_col
Side-by-side regression table in statsmodels.
ref: https://www.statsmodels.org/stable/iolib.html
keywords: latex
```python
import statsmodels.formula.api as smf
from statsmodels.iolib.summary2 import summary_col
m1 = smf.ols("y ~ x1", data=df).fit()
m2 = smf.ols("y ~ x1 + x2", data=df).fit()
table = summary_col([m1, m2], stars=True)
print(table.as_latex())
```

### pf.etable
Regression table for pyfixest models.
ref: https://pyfixest.org/reference/report.etable.html
keywords: latex
```python
import pyfixest as pf
m1 = pf.feols("y ~ x1 | year", data=df)
m2 = pf.feols("y ~ x1 + x2 | year", data=df)
print(pf.etable([m1, m2], type="md"))
```

### to_latex
Export any table to LaTeX.
ref: pandas.DataFrame.to_latex
```python
table = df[["y", "x1", "x2"]].describe().T
table.to_latex("summary.tex", float_format="%.3f")
```
note: Needs the jinja2 package.

### write text file
Write your own text or LaTeX lines.
ref: functions#open
```python
with open("number.tex", "w") as f:
    f.write(f"\\newcommand{{\\meany}}{{{df['y'].mean():.2f}}}\n")
```

### round and format
Control how numbers print.
ref: pandas.DataFrame.round
```python
print(df[["y", "x1"]].round(2).head())
pd.set_option("display.float_format", "{:.3f}".format)
```

## Graphs

### plt.subplots
Create a figure and axes to draw on.
ref: matplotlib.pyplot.subplots
```python
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(df["x1"], df["y"], alpha=0.2)
ax.set(title="Title", xlabel="x", ylabel="y")
```

### hist
Histogram.
ref: matplotlib.pyplot.hist
```python
import matplotlib.pyplot as plt
plt.hist(df["y"], bins=30)
```

### plot
Line plot.
ref: matplotlib.pyplot.plot
```python
import matplotlib.pyplot as plt
means = df.groupby(["year", "treat"])["y"].mean().unstack()
plt.plot(means.index, means[0], label="Control")
plt.plot(means.index, means[1], label="Treated")
plt.legend()
```

### bar
Bar chart.
ref: matplotlib.pyplot.bar
```python
import matplotlib.pyplot as plt
means = df.groupby("cat")["y"].mean()
plt.bar(means.index.astype(str), means)
```

### errorbar
Coefficients with confidence intervals.
ref: matplotlib.pyplot.errorbar
keywords: coefficient plot
```python
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
m = smf.ols("y ~ x1 + x2 + x3", data=df).fit()
b, ci = m.params.drop("Intercept"), 1.96 * m.bse.drop("Intercept")
plt.errorbar(b, b.index, xerr=ci, fmt="o")
plt.axvline(0, linestyle="--", color="gray")
```

### savefig
Save the figure to a file.
ref: matplotlib.pyplot.savefig
```python
import matplotlib.pyplot as plt
plt.hist(df["y"])
plt.savefig("hist.pdf", bbox_inches="tight")
```

### histplot
Histogram or density with groups.
ref: seaborn.histplot
keywords: kdeplot
```python
import seaborn as sns
sns.histplot(data=df, x="y", hue="treat", kde=True)
```

### scatterplot
Scatter plot with color by group.
ref: seaborn.scatterplot
```python
import seaborn as sns
sns.scatterplot(data=df, x="x1", y="y", hue="d")
```

### regplot
Scatter plot with a fitted line.
ref: seaborn.regplot
keywords: binned binscatter
```python
import seaborn as sns
sns.regplot(data=df, x="x1", y="y", scatter_kws={"alpha": 0.2})
sns.regplot(data=df, x="x1", y="y", x_bins=20)   # binned scatter
```

### boxplot
Box plot.
ref: seaborn.boxplot
```python
import seaborn as sns
sns.boxplot(data=df, x="cat", y="y")
```

### lineplot
Means over time with confidence bands.
ref: seaborn.lineplot
```python
import seaborn as sns
sns.lineplot(data=df, x="year", y="y", hue="treat")
```

### heatmap
Color grid, for example of correlations.
ref: seaborn.heatmap
```python
import seaborn as sns
sns.heatmap(df[["y", "x1", "x2", "x3"]].corr(), annot=True, cmap="vlag", center=0)
```

## Time series

### adfuller
Augmented Dickey-Fuller unit root test.
ref: statsmodels.tsa.stattools.adfuller
keywords: stationarity
```python
from statsmodels.tsa.stattools import adfuller
series = pd.read_csv("ts.csv", parse_dates=["date"])
print(adfuller(series["y"])[:2])
```

### plot_acf
Autocorrelation plots.
ref: statsmodels.graphics.tsaplots.plot_acf
keywords: pacf
```python
from statsmodels.graphics.tsaplots import plot_acf, plot_pacf
series = pd.read_csv("ts.csv")
plot_acf(series["y"])
plot_pacf(series["y"])
```

### ARIMA
Fit ARIMA models and forecast.
ref: statsmodels.tsa.arima.model.ARIMA
```python
from statsmodels.tsa.arima.model import ARIMA
series = pd.read_csv("ts.csv", parse_dates=["date"]).set_index("date").asfreq("MS")
m = ARIMA(series["y"], order=(1, 0, 1)).fit()
print(m.forecast(12))
```

### VAR
Vector autoregression.
ref: statsmodels.tsa.vector_ar.var_model.VAR
keywords: impulse response granger
```python
from statsmodels.tsa.api import VAR
series = pd.read_csv("ts.csv", parse_dates=["date"]).set_index("date").asfreq("MS")
m = VAR(series[["y", "x", "z"]]).fit(2)
print(m.test_causality("y", "x").pvalue)
m.irf(12).plot(impulse="x", response="y")
```

### hpfilter
Split a series into trend and cycle.
ref: statsmodels.tsa.filters.hp_filter.hpfilter
keywords: hodrick prescott
```python
from statsmodels.tsa.filters.hp_filter import hpfilter
series = pd.read_csv("ts.csv")
cycle, trend = hpfilter(series["y"], lamb=129600)
```

### Newey-West
Standard errors robust to autocorrelation.
ref: statsmodels.regression.linear_model.OLSResults.get_robustcov_results
keywords: hac
```python
import statsmodels.formula.api as smf
series = pd.read_csv("ts.csv")
m = smf.ols("y ~ x", data=series).fit(cov_type="HAC", cov_kwds={"maxlags": 4})
```

## Machine learning

### train_test_split
Hold out part of the data for testing.
ref: sklearn.model_selection.train_test_split
```python
from sklearn.model_selection import train_test_split
X, y = df[["x1", "x2", "x3"]], df["y"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=1)
```

### LassoCV
Lasso with the penalty chosen by cross-validation.
ref: sklearn.linear_model.LassoCV
keywords: ridge elastic net variable selection
```python
from sklearn.linear_model import LassoCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
m = make_pipeline(StandardScaler(), LassoCV(cv=5)).fit(df[["x1", "x2", "x3"]], df["y"])
print(m[-1].coef_, m[-1].alpha_)
```

### RandomForestRegressor
Random forest prediction.
ref: sklearn.ensemble.RandomForestRegressor
```python
from sklearn.ensemble import RandomForestRegressor
X = df[["x1", "x2", "x3"]]
m = RandomForestRegressor(n_estimators=200, random_state=1).fit(X, df["y"])
print(m.feature_importances_)
```

### cross_val_score
Out-of-sample fit by cross-validation.
ref: sklearn.model_selection.cross_val_score
```python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score
print(cross_val_score(LinearRegression(), df[["x1", "x2"]], df["y"], cv=5, scoring="r2").mean())
```

## Programming

### def
Write your own function.
ref: https://docs.python.org/3/tutorial/controlflow.html#defining-functions
keywords: function
```python
def describe_var(x, digits=2):
    return round(x.mean(), digits), round(x.std(), digits)

print(describe_var(df["y"]))
```

### for
Loop over items.
ref: https://docs.python.org/3/tutorial/controlflow.html#for-statements
keywords: loop range enumerate zip
```python
for name in ["x1", "x2", "x3"]:
    print(name, df[name].mean())

for i, name in enumerate(["a", "b"]):
    print(i, name)
```

### list comprehension
Build a list or dictionary in one line.
ref: https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions
```python
squares = [i**2 for i in range(10) if i % 2 == 0]
means = {name: df[name].mean() for name in ["x1", "x2"]}
```

### if
Choose what to run.
ref: https://docs.python.org/3/tutorial/controlflow.html#if-statements
```python
if df["y"].mean() > 0:
    print("positive")
else:
    print("not positive")
```

### try
Handle errors without stopping.
ref: https://docs.python.org/3/tutorial/errors.html
keywords: except exception
```python
try:
    float("not a number")
except ValueError as error:
    print("failed:", error)
```

### len, sum, range
Common built-in functions.
ref: functions
keywords: min max sorted
```python
values = [3, 1, 2]
print(len(values), sum(values), min(values), max(values), sorted(values))
print(list(range(1, 6)))
```

### rng random draws
Draw random numbers with NumPy.
ref: numpy.random.Generator.normal
keywords: simulate uniform binomial poisson
```python
rng = np.random.default_rng(12345)
rng.normal(0, 1, size=5)
rng.uniform(size=5)
rng.binomial(1, 0.5, size=5)
rng.poisson(2, size=5)
rng.choice(df["y"], size=5, replace=True)
```

### simulation and bootstrap
Repeat a random experiment many times.
ref: numpy.random.Generator.choice
keywords: monte carlo
```python
rng = np.random.default_rng(12345)
y = df["y"].to_numpy()
boot = [rng.choice(y, size=len(y), replace=True).mean() for _ in range(500)]
print(np.std(boot))
```

### np arrays
Arrays and matrix algebra.
ref: numpy.linalg.lstsq
keywords: matrix ols linear algebra
```python
X = np.column_stack([np.ones(len(df)), df["x1"], df["x2"]])
beta, *_ = np.linalg.lstsq(X, df["y"].to_numpy(), rcond=None)
xtx_inv = np.linalg.inv(X.T @ X)
```

### minimize
Numerical optimization.
ref: scipy.optimize.minimize
keywords: maximum likelihood
```python
from scipy.optimize import minimize
result = minimize(lambda b: ((df["y"] - b[0] - b[1] * df["x1"]) ** 2).sum(), x0=[0.0, 0.0])
print(result.x)
```

### time
Time how long code takes.
ref: time#time.perf_counter
```python
from time import perf_counter
start = perf_counter()
df.groupby("g")["y"].mean()
print(f"{perf_counter() - start:.3f} s")
```
