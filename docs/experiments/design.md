# Design, power and randomization

Before you run an experiment, decide how many participants you need, how to assign them to treatments, and how you will analyze the data. This page shows how to do each step in Stata, R and Python.

## How many participants? Power analysis

**Power** is the chance your experiment detects an effect if one really exists. The convention is to aim for 80% power at the 5% significance level. Too few participants and you will likely find "no effect" even when there is one.

Effects are usually stated in **standard deviations** of the outcome, called Cohen's *d*:

| Effect size (*d*) | Rough meaning |
|---|---|
| 0.2 | Small |
| 0.5 | Medium |
| 0.8 | Large |

Use effects from similar past studies to choose a realistic size. Most effects in economics are small.

### Sample size for a given effect

How many people per group do you need to detect an effect of 0.2 standard deviations?

=== "Stata"

    ```stata
    power twomeans 0 0.2, sd(1) power(0.8)
    ```

=== "R"

    ```r
    library(pwr)                            # install.packages("pwr")
    pwr.t.test(d = 0.2, power = 0.8, sig.level = 0.05)
    ```

=== "Python"

    ```python
    from statsmodels.stats.power import TTestIndPower

    TTestIndPower().solve_power(effect_size=0.2, power=0.8, alpha=0.05)
    ```

**Check:** about **394 per group** (788 in total). For a medium effect of 0.5, you need only 64 per group.

### Smallest effect you can detect

Often you know how many people you can afford. Then ask the reverse question: what is the **minimum detectable effect** with 100 per group?

=== "Stata"

    ```stata
    power twomeans 0, n1(100) n2(100) sd(1) power(0.8)
    ```

=== "R"

    ```r
    pwr.t.test(n = 100, power = 0.8, sig.level = 0.05)
    ```

=== "Python"

    ```python
    TTestIndPower().solve_power(nobs1=100, power=0.8, alpha=0.05)
    ```

**Check:** about **0.40 standard deviations**. If you expect a smaller effect than that, you need more participants.

!!! note "Clustered designs need more people"
    If you randomize whole groups, such as classrooms or villages, people within a group are similar, and you effectively have fewer independent observations. Account for this in your power calculation: Stata's `power twomeans` has a `cluster` option, and J-PAL's [power calculation guide](https://www.povertyactionlab.org/resource/power-calculations) explains how.

## Assigning treatments: randomization

Randomize with code, set a seed so the assignment can be reproduced, and save the assignment before you start.

### Simple randomization

Assign exactly half of 100 participants to treatment.

=== "Stata"

    ```stata
    set seed 20260101
    gen double u = runiform()
    sort u
    gen treat = (_n <= _N/2)
    sort id
    ```

=== "R"

    ```r
    library(randomizr)                      # install.packages("randomizr")
    set.seed(20260101)
    participants$treat <- complete_ra(N = nrow(participants))
    ```

=== "Python"

    ```python
    import numpy as np

    rng = np.random.default_rng(20260101)
    n = len(participants)
    participants["treat"] = rng.permutation(np.repeat([0, 1], [n - n // 2, n // 2]))
    ```

### Block (stratified) randomization

If an important characteristic, such as sex or a baseline test score, affects the outcome, randomize **within** groups. This guarantees balance on that characteristic and usually improves precision.

=== "Stata"

    ```stata
    set seed 20260101
    gen double u = runiform()
    bysort female (u): gen treat = (_n <= _N/2)    // half of each group
    ```

=== "R"

    ```r
    participants$treat <- block_ra(blocks = participants$female)
    ```

=== "Python"

    ```python
    participants["treat"] = 0
    for _, rows in participants.groupby("female").groups.items():
        n = len(rows)
        participants.loc[rows, "treat"] = rng.permutation(np.repeat([0, 1], [n - n // 2, n // 2]))
    ```

### Check balance

After randomizing, confirm that groups look similar on characteristics measured before treatment. A regression of each characteristic on the treatment dummy should show no significant differences, apart from the 1 in 20 you expect by chance.

=== "Stata"

    ```stata
    regress female treat, vce(robust)
    ```

=== "R"

    ```r
    library(fixest)
    feols(c(female, age) ~ treat, data = participants, vcov = "hetero")
    ```

=== "Python"

    ```python
    import pyfixest as pf
    pf.feols("female ~ treat", data=participants, vcov="hetero").summary()
    ```

## Pre-register your study

A **pre-registration** is a public, time-stamped record of your hypotheses, design and analysis plan, written before you collect data. It shows readers that you did not search through many analyses and report only the ones that "worked".

| Registry | Use it for |
|---|---|
| [AEA RCT Registry](https://www.socialscienceregistry.org/) | The standard for randomized trials in economics |
| [OSF Registries](https://osf.io/registries) | Any study, with templates for lab and online experiments |
| [AsPredicted](https://aspredicted.org/) | A short, nine-question pre-registration |

A good pre-registration states: the hypotheses, the treatments, the main outcome, the sample size and how it was chosen, the exclusion rules, and the exact regression you will run.

## Analyze the results

With random assignment, the main analysis is simple: regress the outcome on the treatment dummy, with robust standard errors (clustered if you randomized groups). Adding baseline characteristics as controls does not change what you estimate, but often makes it more precise.

See the [Thornton experiment](../fields/behavioral.md#starter-project-do-small-incentives-matter) for a worked example, and [linear regression](../econometrics/ols.md) for the details.

## Learn more

- [J-PAL's guide to randomization](https://www.povertyactionlab.org/resource/randomization)
- [EGAP methods guides](https://egap.org/methods-guides/): short guides to power, randomization and pre-registration
- Duflo, Glennerster and Kremer (2007), "Using Randomization in Development Economics Research: A Toolkit", *Handbook of Development Economics*
