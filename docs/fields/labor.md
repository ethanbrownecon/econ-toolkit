# Labor economics

Labor economics studies how people work and earn: wages, employment, education and training, discrimination, unions and migration. It is the most data-driven field in economics, and many of the causal methods on this site were developed by labor economists.

## Big questions

- How much is an extra year of education worth?
- Why do women earn less than men, and how much is discrimination?
- Do minimum wages cost jobs?
- Do job-training programs work?
- How do immigration and automation affect workers?

## Methods you will use

[Linear regression](../econometrics/ols.md) · [panel fixed effects](../econometrics/panel.md) · [instrumental variables](../econometrics/iv.md) · [difference-in-differences](../econometrics/did.md) · [matching](../econometrics/matching.md)

**JEL codes:** [J: Labor and Demographic Economics](../reference/jel-codes.md#j) · **Leading journals:** see [economics journals](../research/journals.md#top-field-journals)

## Data

| Source | What it has |
|---|---|
| [IPUMS CPS](https://cps.ipums.org/) | Monthly Current Population Survey microdata since 1962: wages, hours, jobs |
| [IPUMS USA](https://usa.ipums.org/) | Census and American Community Survey microdata |
| [Bureau of Labor Statistics](https://www.bls.gov/data/) | Unemployment, wages, employment by industry and area |
| [NLSY](https://www.nlsinfo.org/) | The same people followed over decades |

## Projects on this site

- [Project 1: Wages and education](../projects/wages.md): clean survey data and estimate a wage regression
- [Replication: Do minimum wages cost jobs?](../projects/replication-card-krueger.md): Card and Krueger's New Jersey fast-food study
- [Replication: job training](../projects/replication-lalonde.md): does training raise earnings?
- [Replication: What is a year of college worth?](../projects/replication-card.md): Card's instrumental-variables estimate of the return to schooling

## Starter project: the gender wage gap

How much less do women earn than men, and how much of the gap is explained by education and experience? Use `wage1`, 526 workers from 1976.

=== "Stata"

    ```stata
    bcuse wage1, clear                    // ssc install bcuse
    regress lwage female, vce(robust)
    regress lwage female educ c.exper##c.exper tenure, vce(robust)
    ```

=== "R"

    ```r
    library(fixest)
    data("wage1", package = "wooldridge")

    raw      <- feols(lwage ~ female, data = wage1, vcov = "hetero")
    adjusted <- feols(lwage ~ female + educ + exper + I(exper^2) + tenure,
                      data = wage1, vcov = "hetero")
    etable(raw, adjusted)
    ```

=== "Python"

    ```python
    import pyfixest as pf
    import wooldridge

    wage1 = wooldridge.data("wage1")
    raw = pf.feols("lwage ~ female", data=wage1, vcov="hetero")
    adjusted = pf.feols("lwage ~ female + educ + exper + I(exper**2) + tenure",
                        data=wage1, vcov="hetero")
    pf.etable([raw, adjusted])
    ```

**Check:**

| Model | `female` coefficient | Gap |
|---|---:|---:|
| Raw | −0.397 | Women earn about 33% less |
| With education, experience and tenure | −0.298 | Women earn about 26% less than similar men |

Education and experience explain only a quarter of the gap. The rest could reflect discrimination, occupation, hours, or skills the data do not measure. Labor economists spend whole careers on that remaining gap.

## More project ideas

1. **The gap today.** Download recent CPS data from IPUMS. Has the gap shrunk since 1976? Add occupation controls.
2. **Returns by degree.** Compare wages for high school, some college and college graduates. Does the return differ by sex?
3. **Minimum wages today.** After the [Card and Krueger replication](../projects/replication-card-krueger.md), use BLS county data to compare teen employment in neighboring counties across a state border with different minimum wages.
4. **Union premium.** Use the [panel data page](../econometrics/panel.md) as a template and test whether the union premium has changed over time.

## Well-known economists

| Economist | Known for |
|---|---|
| [Gary Becker](https://www.nobelprize.org/prizes/economic-sciences/1992/becker/facts/) (Nobel 1992) | Human capital: schooling and training as investments; the economics of discrimination |
| [Jacob Mincer](https://en.wikipedia.org/wiki/Jacob_Mincer) | The Mincer equation: log wages on schooling and experience, the regression in [Project 1](../projects/wages.md) |
| [Christopher Pissarides](https://www.nobelprize.org/prizes/economic-sciences/2010/pissarides/facts/) (Nobel 2010), [Dale Mortensen](https://www.nobelprize.org/prizes/economic-sciences/2010/mortensen/facts/) (Nobel 2010) and [Peter Diamond](https://www.nobelprize.org/prizes/economic-sciences/2010/diamond/facts/) (Nobel 2010) | Search frictions: why unemployment and vacancies exist at the same time |
| [David Card](https://www.nobelprize.org/prizes/economic-sciences/2021/card/facts/) (Nobel 2021) and [Alan Krueger](https://en.wikipedia.org/wiki/Alan_Krueger) | Natural experiments on minimum wages, immigration and schooling. See the [replication](../projects/replication-card-krueger.md). |
| [Claudia Goldin](https://www.nobelprize.org/prizes/economic-sciences/2023/goldin/facts/) (Nobel 2023) | The history of women's work and the gender pay gap |
| [David Autor](https://en.wikipedia.org/wiki/David_Autor) | How technology and trade with China changed jobs and wages |
| [George Borjas](https://en.wikipedia.org/wiki/George_Borjas) | The effects of immigration on native workers' wages |

More on the [economists and their ideas](../reference/economists.md) page.

## Classic papers

- Card and Krueger (1994), "Minimum Wages and Employment", *American Economic Review*
- Goldin and Rouse (2000), "Orchestrating Impartiality: The Impact of 'Blind' Auditions on Female Musicians", *American Economic Review*
- Autor, Levy and Murnane (2003), "The Skill Content of Recent Technological Change", *Quarterly Journal of Economics*
- Blau and Kahn (2017), "The Gender Wage Gap: Extent, Trends, and Explanations", *Journal of Economic Literature*
