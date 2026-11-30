# Replication: Do minimum wages cost jobs?

On April 1, 1992, New Jersey raised its minimum wage from $4.25 to $5.05 an hour, one of the highest in the country. Next door, Pennsylvania's stayed at $4.25. The simplest supply-and-demand model predicts that New Jersey employers would hire fewer workers. In **Card and Krueger (1994), "Minimum Wages and Employment: A Case Study of the Fast-Food Industry in New Jersey and Pennsylvania"**, David Card and Alan Krueger surveyed 410 fast-food restaurants before and after the increase. You will reproduce their main result with the simplest version of [difference-in-differences](../econometrics/did.md).

!!! info "What you will practice"
    Reshaped survey data · checking that a policy actually changed behavior · the two-by-two difference-in-differences table · difference-in-differences as a regression · clustered standard errors · unit fixed effects · arguing about parallel trends

    **Time:** about 60 minutes. **Languages:** Stata, R or Python. **Before you start:** read Parts 1 and 2 of the [difference-in-differences page](../econometrics/did.md). This is a good first replication; the [Castle Doctrine replication](replication-castle.md) builds on it with many states and years.

## The design

| Piece | In this study |
|---|---|
| Units | 410 Burger King, KFC, Roy Rogers and Wendy's restaurants |
| Treated group | 331 restaurants in New Jersey |
| Control group | 79 restaurants in eastern Pennsylvania, near the border |
| Before | February and March 1992, a month before the increase |
| After | November and December 1992, about eight months after |
| Outcome | Full-time-equivalent (FTE) employment per restaurant |

The two states share a border, a regional economy and the same fast-food chains, so Pennsylvania shows what would have happened to New Jersey **without** the increase. That is the parallel trends assumption.

## The data

[:material-download: Download minwage.csv](data/minwage.csv){ .md-button .md-button--primary download }

`minwage.csv` has two rows per restaurant, one for each survey. It was built from Card's [public files](https://davidcard.berkeley.edu/data_sets.html) by [`scripts/make_minwage_data.py`](https://github.com/ethanbrownecon/econ-toolkit/blob/main/scripts/make_minwage_data.py).

| Variable | Meaning |
|---|---|
| `store` | Restaurant ID |
| `state`, `nj` | State, and 1 if New Jersey |
| `chain` | Burger King, KFC, Roy Rogers or Wendy's |
| `co_owned` | 1 if owned by the company, not a franchisee |
| `after` | 0 for the first survey, 1 for the second |
| `empft`, `emppt`, `nmgrs` | Full-time workers, part-time workers and managers |
| `wage_st` | Starting wage, in dollars per hour |
| `closed` | 1 if the restaurant had closed for good by the second survey |

Six restaurants closed permanently between the surveys. Following the paper, they count as **zero** employees in the second survey. Restaurants that were closed temporarily, or refused the second interview, are missing.

## Step 1: Load the data and build FTE employment

Card and Krueger count a part-time worker as half a full-time worker:

\[
\text{FTE} = \text{full-time} + \text{managers} + 0.5 \times \text{part-time}
\]

=== "Stata"

    ```stata
    import delimited "https://ethanbrownecon.github.io/econ-toolkit/projects/data/minwage.csv", clear
    gen fte = empft + nmgrs + 0.5*emppt
    tabulate state after
    ```

=== "R"

    ```r
    library(tidyverse)
    library(fixest)

    mw <- read_csv("https://ethanbrownecon.github.io/econ-toolkit/projects/data/minwage.csv") %>%
      mutate(fte = empft + nmgrs + 0.5 * emppt)
    count(mw, state, after)
    ```

=== "Python"

    ```python
    import pandas as pd
    import pyfixest as pf

    mw = pd.read_csv("https://ethanbrownecon.github.io/econ-toolkit/projects/data/minwage.csv")
    mw["fte"] = mw["empft"] + mw["nmgrs"] + 0.5 * mw["emppt"]
    mw.groupby(["state", "after"]).size()
    ```

**Check:** 820 rows: 331 New Jersey and 79 Pennsylvania restaurants, each surveyed twice.

## Step 2: Did the law change wages?

Before asking about jobs, check that the policy did something. If New Jersey restaurants already paid $5.05, the law could not have mattered.

=== "Stata"

    ```stata
    table state after, statistic(mean wage_st) nformat(%4.2f)
    ```

=== "R"

    ```r
    mw %>%
      summarise(mean_wage = mean(wage_st, na.rm = TRUE), .by = c(state, after))
    ```

=== "Python"

    ```python
    mw.groupby(["state", "after"])["wage_st"].mean().unstack()
    ```

**Check:**

| Average starting wage | Before | After |
|---|---:|---:|
| New Jersey | $4.61 | $5.08 |
| Pennsylvania | $4.63 | $4.62 |

![Bar chart: before the increase, starting wages in both states were spread from $4.25 to $5.00; afterward, almost every New Jersey restaurant paid $5.05 while Pennsylvania was unchanged](images/minwage_wages.png)

The law bit. Before, about a third of restaurants in **both** states paid exactly $4.25. Afterward, nearly every New Jersey restaurant paid $5.05, and Pennsylvania looked the same as before.

## Step 3: The two-by-two table

Compute average FTE employment for each state in each period.

=== "Stata"

    ```stata
    table state after, statistic(mean fte) nformat(%5.2f)
    ```

=== "R"

    ```r
    means <- mw %>%
      summarise(fte = mean(fte, na.rm = TRUE), .by = c(state, after)) %>%
      pivot_wider(names_from = after, values_from = fte, names_prefix = "after_") %>%
      mutate(change = after_1 - after_0)
    means
    ```

=== "Python"

    ```python
    means = mw.groupby(["state", "after"])["fte"].mean().unstack()
    means["change"] = means[1] - means[0]
    means
    ```

**Check:**

| FTE employment | Before | After | Change |
|---|---:|---:|---:|
| New Jersey | 20.44 | 21.03 | +0.59 |
| Pennsylvania | 23.33 | 21.17 | −2.16 |
| **Difference-in-differences** | | | **+2.75** |

These match Table 3 of the paper. The difference-in-differences is New Jersey's change minus Pennsylvania's change: 0.59 − (−2.16) = 2.75. (The paper reports 2.76 because it subtracts rounded numbers.)

![Line chart: Pennsylvania employment fell from 23.33 to 21.17 while New Jersey rose from 20.44 to 21.03; a dashed line shows New Jersey falling to 18.28 had it followed Pennsylvania's trend](images/minwage_did.png)

Read the chart this way. Without the law, New Jersey would have followed Pennsylvania's path, the dashed line. Instead, New Jersey employment rose slightly. The gap between where New Jersey ended up and the dashed line is the estimated effect: **2.75 more workers per restaurant**, not fewer.

??? note "Why not just compare New Jersey before and after?"
    New Jersey's change alone, +0.59, mixes the law with everything else that happened in 1992, such as a recession. Comparing New Jersey with Pennsylvania after the law, 21.03 − 21.17 = −0.14, mixes the law with permanent differences between the states. Pennsylvania's restaurants were bigger to start with. Difference-in-differences removes both: the before-and-after comparison removes permanent differences, and Pennsylvania's change removes shared shocks.

## Step 4: Difference-in-differences as a regression

The table gives the estimate but no standard error. A regression gives both:

\[
\text{FTE}_{it} = \beta_0 + \beta_1\,\text{NJ}_i + \beta_2\,\text{After}_t + \delta\,(\text{NJ}_i \times \text{After}_t) + \varepsilon_{it}
\]

\(\delta\) is the difference-in-differences. Each restaurant appears twice, so cluster standard errors by restaurant.

=== "Stata"

    ```stata
    regress fte i.nj##i.after, vce(cluster store)
    ```

=== "R"

    ```r
    did <- feols(fte ~ nj * after, data = mw, cluster = ~store)
    summary(did)
    ```

=== "Python"

    ```python
    did = pf.feols("fte ~ nj * after", data=mw, vcov={"CRV1": "store"})
    did.summary()
    ```

**Check:**

| Coefficient | Estimate | Meaning |
|---|---:|---|
| Intercept | 23.33 | Pennsylvania, before |
| `nj` | −2.89 | New Jersey minus Pennsylvania, before |
| `after` | −2.17 | Pennsylvania's change |
| `nj × after` | **2.75** (standard error 1.31) | The difference-in-differences |

Every number in the two-by-two table can be rebuilt from these four coefficients. The 95% confidence interval runs from about 0.2 to 5.3 workers. If parallel trends holds, the data rule out the job losses the simple model predicts.

## Step 5: Compare the same restaurants

Some restaurants are missing from one survey. Adding **restaurant fixed effects** compares each restaurant only with itself, so differences in which restaurants answered cannot drive the result.

=== "Stata"

    ```stata
    * reghdfe needs: ssc install reghdfe, ssc install ftools, ssc install require
    gen nj_after = nj * after
    reghdfe fte nj_after, absorb(store after) vce(cluster store)
    ```

=== "R"

    ```r
    fe <- feols(fte ~ nj:after | store + after, data = mw, cluster = ~store)
    etable(did, fe, keep = "nj")
    ```

=== "Python"

    ```python
    fe = pf.feols("fte ~ nj:after | store + after", data=mw, vcov={"CRV1": "store"})
    pf.etable([did, fe])
    ```

**Check:** **2.75** (standard error 1.34), using the 384 restaurants observed in both surveys. The estimate does not change, so the result does not come from restaurants dropping out.

## Is the comparison fair?

Everything rests on **parallel trends**: without the law, New Jersey employment would have changed by the same amount as Pennsylvania's. With only one survey before the law, you cannot check whether the two states were moving together beforehand. You have to argue it.

Reasons to worry:

- **Pennsylvania's fall.** Pennsylvania employment fell by 2.16 workers per restaurant. Was that a real local downturn, or noise in a small sample of 79 restaurants? If Pennsylvania had an unusually bad year, the estimate is too large.
- **Survey data.** Managers reported employment over the phone. Neumark and Wascher (2000) used payroll records from a different set of restaurants and found **job losses** in New Jersey. Card and Krueger (2000) replied with government employment data and again found no losses. The debate shaped modern minimum wage research.
- **Only two states.** The treatment varies only between two states, but the standard errors are clustered by restaurant. That treats each restaurant as an independent piece of evidence. If a shock hits every restaurant in Pennsylvania at once, the true uncertainty is larger than the standard error says.
- **Short run.** Eight months may be too soon for restaurants to replace workers with machines or for new restaurants to decide not to open.

Card and Krueger strengthened their case with a second comparison **inside** New Jersey: restaurants that already paid $5.00 or more were barely affected by the law, so they make another control group. Try it in the first exercise below.

## What you learned

- [x] How to build an outcome variable from survey responses
- [x] Why you check that a policy changed behavior before measuring its effect
- [x] How the two-by-two table produces a difference-in-differences estimate
- [x] How the same estimate comes from a regression with an interaction, and why you cluster
- [x] How unit fixed effects compare each restaurant with itself
- [x] Why parallel trends is an argument, and how a famous result was debated

## Go further

1. **A control group inside New Jersey.** Keep only New Jersey restaurants. Mark those whose starting wage before the law was $4.25 as `low` and those paying $5.00 or more as `high`. Run the same difference-in-differences with `low` in place of `nj`. Do restaurants hit hardest by the law lose more jobs?
2. **Full-time versus part-time.** Use `empft` and `emppt` as separate outcomes. Did restaurants shift between full-time and part-time workers?
3. **By chain.** Add `i.chain` (Stata), `chain` (R) or `C(chain)` (Python) as a control in Step 4, or run the regression separately for each chain.
4. **Read the debate.** Read Neumark and Wascher (2000) and Card and Krueger (2000) in the *American Economic Review*. Which evidence do you find more convincing, and why?

## References

- Card, David and Alan B. Krueger (1994), "Minimum Wages and Employment: A Case Study of the Fast-Food Industry in New Jersey and Pennsylvania", *American Economic Review* 84(4), 772–793.
- Neumark, David and William Wascher (2000), "Minimum Wages and Employment: A Case Study of the Fast-Food Industry in New Jersey and Pennsylvania: Comment", *American Economic Review* 90(5), 1362–1396.
- Card, David and Alan B. Krueger (2000), "Minimum Wages and Employment: A Case Study of the Fast-Food Industry in New Jersey and Pennsylvania: Reply", *American Economic Review* 90(5), 1397–1420.
