# Replication: What is a year of college worth?

People with more schooling earn more. But they also differ in ability, motivation and family background, so a simple regression mixes the effect of schooling with everything else. In **Card (1995), "Using Geographic Variation in College Proximity to Estimate the Return to Schooling"**, David Card found a clever source of variation: whether a young man **grew up near a four-year college**. You will reproduce his main estimates with [instrumental variables](../econometrics/iv.md).

!!! info "What you will practice"
    The omitted variable problem · choosing and defending an instrument · checking balance · first stage and reduced form · two-stage least squares by the book · weak instrument and overidentification tests · interpreting a local effect

    **Time:** about 90 minutes. **Languages:** Stata, R or Python. **Before you start:** read the [instrumental variables page](../econometrics/iv.md).

## The data and the idea

`card` has 3,010 men from the National Longitudinal Survey of Young Men. They were 14 to 24 years old in 1966, and their wages were measured in 1976.

| Variable | Meaning |
|---|---|
| `lwage` | Log hourly wage in 1976 |
| `educ` | Years of schooling |
| `nearc4` | 1 if they grew up in a county with a four-year college (the instrument) |
| `exper`, `expersq` | Potential experience and its square |
| `black`, `smsa`, `south` | Race, living in a city, living in the South (in 1976) |
| `smsa66`, `reg662`–`reg669` | City and region **in 1966**, when they were growing up |

**The idea:** a college nearby makes college cheaper, since you can live at home, so it pushes some people to stay in school longer. If living near a college affects wages **only** through more schooling, it can separate the effect of schooling from ability and background.

![Dot chart: men near a college have more schooling and higher wages](images/card_wald.png)

## Step 1: Load the data

=== "Stata"

    ```stata
    ssc install bcuse
    bcuse card, clear
    local controls "exper expersq black smsa south smsa66 reg662-reg669"
    ```

=== "R"

    ```r
    library(tidyverse)
    library(fixest)
    data("card", package = "wooldridge")       # install.packages("wooldridge")

    controls <- "exper + expersq + black + smsa + south + smsa66 +
                 reg662 + reg663 + reg664 + reg665 + reg666 + reg667 + reg668 + reg669"
    ```

=== "Python"

    ```python
    # pip install wooldridge pyfixest
    import pyfixest as pf
    import wooldridge

    card = wooldridge.data("card")
    controls = ("exper + expersq + black + smsa + south + smsa66 + reg662 + reg663"
                " + reg664 + reg665 + reg666 + reg667 + reg668 + reg669")
    ```

## Step 2: The OLS benchmark

=== "Stata"

    ```stata
    regress lwage educ `controls', vce(robust)
    ```

=== "R"

    ```r
    ols <- feols(as.formula(paste("lwage ~ educ +", controls)), data = card, vcov = "hetero")
    ```

=== "Python"

    ```python
    ols = pf.feols(f"lwage ~ educ + {controls}", data=card, vcov="hetero")
    ols.summary()
    ```

**Check:** **0.075**. Each year of schooling goes with about 7.5% higher wages. But if able people both stay in school longer and earn more, this is biased **upward**.

## Step 3: Is the instrument plausible? Check balance

An instrument should be as good as random. Compare men who did and did not grow up near a college.

=== "Stata"

    ```stata
    tabstat educ lwage fatheduc motheduc IQ, by(nearc4)
    ```

=== "R"

    ```r
    card %>%
      summarise(across(c(educ, lwage, fatheduc, motheduc, IQ), ~ mean(.x, na.rm = TRUE)),
                .by = nearc4)
    ```

=== "Python"

    ```python
    card.groupby("nearc4")[["educ", "lwage", "fatheduc", "motheduc", "IQ"]].mean()
    ```

**Check:**

| | Not near a college | Near a college |
|---|---:|---:|
| Years of schooling | 12.7 | 13.5 |
| Log wage | 6.16 | 6.31 |
| Father's schooling | 9.2 | 10.4 |
| Mother's schooling | 9.9 | 10.5 |
| IQ score | 100.6 | 103.2 |

The instrument is **not** random: families near colleges are more educated and more urban, and fewer live in the South. If those differences affect wages directly, the instrument is invalid. This is why Card controls for region and city in 1966. The question is whether, among men from the **same region and type of place**, living near a college is as good as random. That is an argument, not something the data can prove.

## Step 4: First stage and reduced form

=== "Stata"

    ```stata
    regress educ nearc4 `controls', vce(robust)     // first stage
    regress lwage nearc4 `controls', vce(robust)    // reduced form
    ```

=== "R"

    ```r
    fs <- feols(as.formula(paste("educ ~ nearc4 +", controls)), data = card, vcov = "hetero")
    rf <- feols(as.formula(paste("lwage ~ nearc4 +", controls)), data = card, vcov = "hetero")
    etable(fs, rf)
    ```

=== "Python"

    ```python
    fs = pf.feols(f"educ ~ nearc4 + {controls}", data=card, vcov="hetero")
    rf = pf.feols(f"lwage ~ nearc4 + {controls}", data=card, vcov="hetero")
    pf.etable([fs, rf])
    ```

**Check:**

| | Effect of growing up near a college |
|---|---:|
| First stage: on years of schooling | **0.320** (standard error 0.085) |
| Reduced form: on log wage | **0.042** (standard error 0.018) |

Growing up near a college adds about a third of a year of schooling, and raises wages by about 4%. If the college affects wages only through schooling, each year of schooling must be worth 0.042 / 0.320 = **0.1315**. That ratio is the IV estimate.

## Step 5: Two-stage least squares

Run both stages together so the standard errors are correct.

=== "Stata"

    ```stata
    ivregress 2sls lwage `controls' (educ = nearc4), vce(robust)
    estat firststage
    ```

=== "R"

    ```r
    iv <- feols(as.formula(paste("lwage ~", controls, "| educ ~ nearc4")),
                data = card, vcov = "hetero")
    etable(ols, iv, keep = "educ")
    fitstat(iv, ~ ivwald)              # robust first-stage F
    ```

=== "Python"

    ```python
    iv = pf.feols(f"lwage ~ {controls} + [educ ~ nearc4]", data=card, vcov="hetero")
    pf.etable([ols, iv])
    iv.first_stage.diagnostics.f_stat  # robust first-stage F
    ```

**Check:** the IV estimate is **0.1315** (standard error 0.054), with a 95% confidence interval from about 0.03 to 0.24. The robust first-stage F is **14.1**, above the rule-of-thumb of 10.

## Step 6: A second instrument

The data also record whether a **two-year** college was nearby (`nearc2`). With two instruments, you can test whether they agree.

=== "Stata"

    ```stata
    ivregress 2sls lwage `controls' (educ = nearc4 nearc2), vce(robust)
    estat overid
    ```

=== "R"

    ```r
    iv2 <- feols(as.formula(paste("lwage ~", controls, "| educ ~ nearc4 + nearc2")),
                 data = card, vcov = "hetero")
    ```

=== "Python"

    ```python
    iv2 = pf.feols(f"lwage ~ {controls} + [educ ~ nearc4 + nearc2]", data=card, vcov="hetero")
    iv2.summary()
    ```

**Check:** **0.157** (standard error 0.052). Stata's robust overidentification test gives p = 0.26: the two instruments do not significantly disagree. That is reassuring, but it cannot prove either instrument is valid. If both were invalid in the same way, the test would pass too.

## Compare the estimates

| Method | Return to a year of schooling | Standard error |
|---|---:|---:|
| OLS | 0.075 | 0.004 |
| IV, four-year college | **0.132** | 0.054 |
| IV, two- and four-year colleges | 0.157 | 0.052 |

These match Card's results as reported in Wooldridge's *Introductory Econometrics* (Example 15.4), in all three languages.

## Why is IV larger than OLS?

If OLS were biased upward by ability, IV should be **smaller**. It is larger. Card's explanation is that IV estimates a **local** effect: the return for men whose schooling was changed by a nearby college. These are often men from poorer families, who faced the highest costs of school and may gain the most from it. Measurement error in reported schooling, which biases OLS toward zero, can also contribute.

Notice the precision cost too: the IV standard error is about 15 times larger than OLS. The confidence interval runs from about 3% to 24%.

## What you learned

- [x] Why OLS can be biased when an important variable such as ability is missing
- [x] How an instrument works: first stage, reduced form and their ratio
- [x] How to probe an instrument with balance checks, and why the exclusion restriction remains an argument
- [x] Weak instrument and overidentification tests, and their limits
- [x] Why IV can estimate a local effect that differs from the average

## Go further

1. **Control for ability directly.** Add `IQ` to the OLS regression. It is missing for some men, so compare the sample sizes. What happens to the return to schooling?
2. **Who responds?** Card argues the effect of a nearby college is largest for children from less-educated families. Split the sample by father's schooling and compare first stages.
3. **No controls.** Drop the 1966 region and city controls. How much does the IV estimate change, and what does that tell you about the instrument?
4. **Read the paper.** Card (1995) is short and readable. Compare your table with his.

## Reference

Card, David (1995), "Using Geographic Variation in College Proximity to Estimate the Return to Schooling", in Christofides, Grant and Swidinsky (eds.), *Aspects of Labour Market Behaviour: Essays in Honour of John Vanderkamp*, University of Toronto Press, 201–222.
