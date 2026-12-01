# Behavioral and experimental economics

Behavioral economics studies how real people depart from the perfectly rational decision-maker of textbooks: they procrastinate, follow defaults, fear losses and respond to how choices are framed. Experimental economics tests these ideas, and many others, with **randomized experiments** in the lab and in the field.

## Big questions

- Why do people under-save for retirement, and do automatic enrollment defaults help?
- Do small incentives or nudges change important behavior?
- How do people really react to risk, losses and uncertainty?
- When do people cooperate, trust and punish unfairness?
- Which development and health programs work, judged by randomized trials?

## Methods you will use

Randomized experiments, analyzed with [regression](../econometrics/ols.md) · [logit and probit](../econometrics/logit.md) for yes/no outcomes · balance checks · clustered standard errors

!!! tip "Why randomization is so powerful"
    When a treatment is assigned by lottery, the treated and control groups are alike on average in everything, measured or not. A simple difference in means is then the causal effect. No other method needs so few assumptions. See [selection bias](../econometrics/index.md#the-core-problem-correlation-is-not-causation).

**JEL codes:** [D9](../reference/jel-codes.md#d) behavioral economics, [C9](../reference/jel-codes.md#c) design of experiments · **Leading journals:** see [economics journals](../research/journals.md#top-field-journals)

## Data

| Source | What it has |
|---|---|
| [AEA RCT Registry](https://www.socialscienceregistry.org/) | Registered randomized trials in economics, with links to papers |
| [J-PAL](https://www.povertyactionlab.org/) | Hundreds of randomized evaluations, many with public data |
| [Harvard Dataverse](https://dataverse.harvard.edu/) | Replication data, including for most published experiments |
| [Mixtape data](https://github.com/scunning1975/mixtape) | Teaching datasets, including the experiment below |

## Run your own experiment

The [Experiments](../experiments/index.md) section covers power calculations, randomization, pre-registration, and programming experiments in [oTree](../experiments/otree.md) and [z-Tree](../experiments/ztree.md).

## Projects on this site

- [Fun project: Your Spotify listening](../projects/spotify.md): revealed preference and diminishing marginal utility in your own skips
- [Replication: job training](../projects/replication-lalonde.md): a randomized experiment as the benchmark every other method must match

## Starter project: do small incentives matter?

In rural Malawi in 2004, Rebecca Thornton offered people a free HIV test. To find out their result, they had to walk to a clinic later. She randomly gave some people a small cash voucher, worth between nothing and about three dollars, paid only if they collected their result. Did such small amounts change behavior?

| Variable | Meaning |
|---|---|
| `got` | 1 if the person collected their HIV result |
| `any` | 1 if they were offered any incentive (randomly assigned) |
| `tinc` | Incentive amount, in US dollars |
| `distvct` | Distance to the results center, in kilometers |
| `villnum` | Village, for clustering standard errors |

=== "Stata"

    ```stata
    use "https://github.com/scunning1975/mixtape/raw/master/thornton_hiv.dta", clear
    keep if MainSample == 1

    tabulate any, summarize(got)                      // share who got results, by group
    regress got any, vce(cluster villnum)
    regress got any tinc distvct, vce(cluster villnum)
    ```

=== "R"

    ```r
    library(tidyverse)
    library(haven)
    library(fixest)

    hiv <- read_dta("https://github.com/scunning1975/mixtape/raw/master/thornton_hiv.dta") %>%
      zap_labels() %>%
      filter(MainSample == 1)

    hiv %>% summarise(got = mean(got), .by = any)
    etable(feols(got ~ any, data = hiv, cluster = ~villnum),
           feols(got ~ any + tinc + distvct, data = hiv, cluster = ~villnum))
    ```

=== "Python"

    ```python
    import pandas as pd
    import pyfixest as pf

    hiv = pd.read_stata("https://github.com/scunning1975/mixtape/raw/master/thornton_hiv.dta")
    hiv = hiv[hiv["MainSample"] == 1]

    hiv.groupby("any")["got"].mean()
    pf.etable([pf.feols("got ~ any", data=hiv, vcov={"CRV1": "villnum"}),
               pf.feols("got ~ any + tinc + distvct", data=hiv, vcov={"CRV1": "villnum"})])
    ```

**Check:** 2,812 people. Without an incentive, **34%** collected their result. With any incentive, **79%** did: an effect of **45 percentage points**. In the second model, each extra dollar adds about 8 points, and each extra kilometer of distance takes away about 3.

| Incentive offered | Share who collected their result |
|---|---:|
| None | 34% |
| Under $0.25 | 64% |
| $0.25 to $0.50 | 70% |
| $0.50 to $1 | 77% |
| Over $1 | 86% |

The biggest jump comes from the first few cents. Standard theory says such small amounts should barely matter for something as important as learning your HIV status. That they matter so much is a classic behavioral finding: small frictions and small nudges have large effects.

## More project ideas

1. **Balance check.** Compare age, sex and education across incentive groups. Randomization should make them similar. Are they?
2. **Who responds most?** Interact `any` with `male` or with distance. Do incentives help most where the trip is longest?
3. **Defaults and saving.** Read Madrian and Shea (2001) on automatic enrollment in retirement plans, then look for public data on default effects.
4. **Run your own experiment.** Randomize two wordings of a survey question among classmates and test whether answers differ.

## Well-known economists

| Economist | Known for |
|---|---|
| [Herbert Simon](https://www.nobelprize.org/prizes/economic-sciences/1978/simon/facts/) (Nobel 1978) | Bounded rationality: people satisfice instead of optimizing |
| [Daniel Kahneman](https://www.nobelprize.org/prizes/economic-sciences/2002/kahneman/facts/) (Nobel 2002) and [Amos Tversky](https://en.wikipedia.org/wiki/Amos_Tversky) | Prospect theory, loss aversion and judgment heuristics |
| [Vernon Smith](https://www.nobelprize.org/prizes/economic-sciences/2002/smith/facts/) (Nobel 2002) | Laboratory experiments on how markets work |
| [Thomas Schelling](https://www.nobelprize.org/prizes/economic-sciences/2005/schelling/facts/) (Nobel 2005) | Commitment, focal points and self-control |
| [Richard Thaler](https://www.nobelprize.org/prizes/economic-sciences/2017/thaler/facts/) (Nobel 2017) | Mental accounting and nudges |
| [David Laibson](https://en.wikipedia.org/wiki/David_Laibson) | Present bias and why people under-save |

More on the [economists and their ideas](../reference/economists.md) page.

## Classic papers

- Kahneman and Tversky (1979), "Prospect Theory: An Analysis of Decision under Risk", *Econometrica*
- Madrian and Shea (2001), "The Power of Suggestion: Inertia in 401(k) Participation and Savings Behavior", *Quarterly Journal of Economics*
- Thornton (2008), "The Demand for, and Impact of, Learning HIV Status", *American Economic Review*
