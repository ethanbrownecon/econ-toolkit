# Difference-in-Differences

## Two groups, two periods
keywords: did 2x2

```stata
* treat: 1 for the treated group. post: 1 after treatment.
regress y i.treat##i.post, vce(cluster id)
```

```r
library(fixest)

# treat: 1 for the treated group. post: 1 after treatment.
m <- feols(y ~ treat * post, df, cluster = ~id)
summary(m)
```

```python
import pyfixest as pf

# treat: 1 for the treated group. post: 1 after treatment.
m = pf.feols("y ~ treat * post", df, vcov={"CRV1": "id"})
m.summary()
```

## Two-way fixed effects
keywords: twfe did panel

```stata
* ssc install reghdfe
* first_treat: first treated year, 0 if never treated
gen treated_now = first_treat > 0 & year >= first_treat
reghdfe y treated_now, absorb(id year) vce(cluster id)
```

```r
library(fixest)

# first_treat: first treated year, 0 if never treated
df$treated_now <- as.integer(df$first_treat > 0 & df$year >= df$first_treat)
m <- feols(y ~ treated_now | id + year, df, cluster = ~id)
summary(m)
```

```python
import pyfixest as pf

# first_treat: first treated year, 0 if never treated
df["treated_now"] = ((df["first_treat"] > 0) & (df["year"] >= df["first_treat"])).astype(int)
m = pf.feols("y ~ treated_now | id + year", df, vcov={"CRV1": "id"})
m.summary()
```

## Event study with plot
keywords: leads lags dynamic pretrends

```stata
* ssc install reghdfe
* ssc install coefplot
* Event time, binned at -4 and +4. Never-treated units go in the base period, -1.
gen rel = year - first_treat if first_treat > 0
replace rel = max(-4, min(4, rel)) if !missing(rel)
replace rel = -1 if first_treat == 0
gen rel_pos = rel + 4

reghdfe y ib3.rel_pos, absorb(id year) vce(cluster id)
coefplot, keep(*.rel_pos) omitted baselevels vertical yline(0) ///
    rename(0.rel_pos = "-4" 1.rel_pos = "-3" 2.rel_pos = "-2" 3.rel_pos = "-1" ///
           4.rel_pos = "0" 5.rel_pos = "1" 6.rel_pos = "2" 7.rel_pos = "3" 8.rel_pos = "4")
```

```r
library(fixest)

# Event time, binned at -4 and +4. Never-treated units go in the base period, -1.
df$rel <- ifelse(df$first_treat > 0, pmin(pmax(df$year - df$first_treat, -4), 4), -1)

es <- feols(y ~ i(rel, ref = -1) | id + year, df, cluster = ~id)
iplot(es, xlab = "Periods since treatment")
```

```python
import numpy as np
import pyfixest as pf

# Event time, binned at -4 and +4. Never-treated units go in the base period, -1.
df["rel"] = np.where(df["first_treat"] > 0, (df["year"] - df["first_treat"]).clip(-4, 4), -1).astype(int)

es = pf.feols("y ~ i(rel, ref=-1) | id + year", df, vcov={"CRV1": "id"})
es.summary()
es.iplot()
```

## Joint test of pre-trends
keywords: parallel trends placebo leads

```stata
* ssc install reghdfe
gen rel = cond(first_treat == 0, -1, max(-4, min(4, year - first_treat)))
gen rel_pos = rel + 4
reghdfe y ib3.rel_pos, absorb(id year) vce(cluster id)
testparm i(0 1 2).rel_pos
```

```r
library(fixest)

df$rel <- ifelse(df$first_treat > 0, pmin(pmax(df$year - df$first_treat, -4), 4), -1)
es <- feols(y ~ i(rel, ref = -1) | id + year, df, cluster = ~id)
wald(es, keep = "rel::-[234]")
```

```python
import numpy as np
import pyfixest as pf

df["rel"] = np.where(df["first_treat"] > 0, (df["year"] - df["first_treat"]).clip(-4, 4), -1).astype(int)
es = pf.feols("y ~ i(rel, ref=-1) | id + year", df, vcov={"CRV1": "id"})

names = list(es.coef().index)
leads = [i for i, name in enumerate(names) if name.endswith(("::-4", "::-3", "::-2"))]
R = np.eye(len(names))[leads]
print(es.wald_test(R=R))
```

## Callaway and Sant'Anna
keywords: staggered adoption group-time att

```stata
* ssc install csdid
* ssc install drdid
csdid y, ivar(id) time(year) gvar(first_treat) notyet
estat simple
estat event
csdid_plot
```

```r
library(did)

out <- att_gt(yname = "y", tname = "year", idname = "id", gname = "first_treat",
              data = df, control_group = "notyettreated")
summary(aggte(out, type = "simple"))
event <- aggte(out, type = "dynamic")
ggdid(event)
```

```python
import pyfixest as pf

# Gardner's two-stage estimator, a related fix for staggered timing (not Callaway-Sant'Anna itself)
fit = pf.event_study(df, yname="y", idname="id", tname="year", gname="first_treat", estimator="did2s")
fit.summary()
```

## Sun and Abraham
keywords: staggered interaction weighted

```stata
* ssc install eventstudyinteract
* ssc install avar
gen rel = year - first_treat if first_treat > 0
gen never = first_treat == 0
gen cohort = first_treat if first_treat > 0

gen lead4 = rel <= -4 & !missing(rel)
gen lead3 = rel == -3
gen lead2 = rel == -2
forvalues k = 0/3 {
    gen lag`k' = rel == `k'
}
gen lag4 = rel >= 4 & !missing(rel)

eventstudyinteract y lead4 lead3 lead2 lag0 lag1 lag2 lag3 lag4, ///
    cohort(cohort) control_cohort(never) absorb(id year) vce(cluster id)
```

```r
library(fixest)

df$cohort <- ifelse(df$first_treat == 0, 10000, df$first_treat)   # never treated
m <- feols(y ~ sunab(cohort, year) | id + year, df, cluster = ~id)
iplot(m)
summary(m, agg = "att")
```
