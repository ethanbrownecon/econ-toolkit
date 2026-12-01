# Macroeconomics

Macroeconomics studies the economy as a whole: growth, recessions, unemployment, inflation, and what central banks and governments can do about them.

## Big questions

- What causes recessions, and how can policy shorten them?
- How does monetary policy affect inflation and jobs?
- Is there a trade-off between inflation and unemployment?
- What drives long-run growth?
- How large are the effects of government spending and tax cuts?

## Methods you will use

Time-series [regression](../econometrics/ols.md) · [panel data](../econometrics/panel.md) across countries or states · natural experiments and narrative identification · [charts](../data/visualization.md) of long time series

**JEL codes:** [E: Macroeconomics and Monetary Economics](../reference/jel-codes.md#e) · **Leading journals:** see [economics journals](../research/journals.md#top-field-journals)

## Data

| Source | What it has |
|---|---|
| [FRED](https://fred.stlouisfed.org/) | 800,000+ US and international series ([API guide](../data/apis.md#apis-with-a-key-fred)) |
| [Bureau of Economic Analysis](https://www.bea.gov/data) | US GDP, income and spending |
| [IMF World Economic Outlook](https://www.imf.org/en/Publications/WEO) | Forecasts and history for every country |
| [Penn World Table](https://www.rug.nl/ggdc/productivity/pwt/) | Long-run growth across countries |

## Starter project: the economy in charts

The macro starter is a full guided project on this site: **[Project 2: The economy in charts](../projects/fred.md)**. You download 75 years of US data from FRED, shade recessions, test the Phillips curve decade by decade and estimate Okun's law, in Stata, R or Python.

**Key results:** the Phillips curve holds in the 1960s (correlation −0.81) and breaks down in the 1970s (+0.14). Okun's law: each extra point of GDP growth lowers unemployment by about 0.42 points.

## More project ideas

1. **The Fed's reaction.** Plot the federal funds rate (`FEDFUNDS`) against inflation and unemployment. Does it follow a Taylor rule? Regress the rate on inflation and the unemployment gap.
2. **Recessions compared.** How long did unemployment take to return to its pre-recession level after 1982, 1991, 2001, 2008 and 2020?
3. **State business cycles.** Use FRED's state unemployment series (such as `CAUR`) to see which states were hit hardest in 2008 and 2020, and relate it to industry mix.
4. **Inflation expectations.** Compare actual inflation with the University of Michigan's inflation expectations series (`MICH`).

## Well-known economists

| Economist | Known for |
|---|---|
| [John Maynard Keynes](https://en.wikipedia.org/wiki/John_Maynard_Keynes) | Aggregate demand, and fiscal policy in recessions |
| [Milton Friedman](https://www.nobelprize.org/prizes/economic-sciences/1976/friedman/facts/) (Nobel 1976) | Monetarism, the permanent income hypothesis and the natural rate |
| [Robert Solow](https://www.nobelprize.org/prizes/economic-sciences/1987/solow/facts/) (Nobel 1987) | The Solow growth model |
| [Robert Lucas](https://www.nobelprize.org/prizes/economic-sciences/1995/lucas/facts/) (Nobel 1995) | Rational expectations and the Lucas critique |
| [Finn Kydland](https://www.nobelprize.org/prizes/economic-sciences/2004/kydland/facts/) (Nobel 2004) and [Edward Prescott](https://www.nobelprize.org/prizes/economic-sciences/2004/prescott/facts/) (Nobel 2004) | Credible policy rules and real business cycles |
| [Thomas Sargent](https://www.nobelprize.org/prizes/economic-sciences/2011/sargent/facts/) (Nobel 2011) and [Christopher Sims](https://www.nobelprize.org/prizes/economic-sciences/2011/sims/facts/) (Nobel 2011) | Measuring cause and effect in the macroeconomy |
| [Ben Bernanke](https://www.nobelprize.org/prizes/economic-sciences/2022/bernanke/facts/) (Nobel 2022) | Banks and financial crises; chaired the Federal Reserve in 2008 |
| [Robert Hall](https://www.nobelprize.org/prizes/economic-sciences/2026/hall/facts/) (Nobel 2026) and [Michael Woodford](https://www.nobelprize.org/prizes/economic-sciences/2026/woodford/facts/) (Nobel 2026) | Macro models built on household and firm decisions, used to guide stabilization policy |

More on the [economists and their ideas](../reference/economists.md) page.

## Classic papers

- Okun (1962), "Potential GNP: Its Measurement and Significance", *Proceedings of the Business and Economic Statistics Section, American Statistical Association*
- Friedman (1968), "The Role of Monetary Policy", *American Economic Review*
- Romer and Romer (2004), "A New Measure of Monetary Shocks: Derivation and Implications", *American Economic Review*
