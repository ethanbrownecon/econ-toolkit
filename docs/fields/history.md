# Economic history

Economic history studies how economies changed over the long run: the Industrial Revolution, the rise and fall of nations, past financial crises and the deep roots of today's inequality. Economic historians use old records to test ideas that short modern datasets cannot.

## Big questions

- Why did the Industrial Revolution start in Britain?
- Why did some countries catch up with the rich world while others fell behind?
- What caused the Great Depression, and what ended it?
- How did slavery, colonialism and institutions shape development that persists today?
- What can past pandemics, wars and crises teach us about current ones?

## Methods you will use

Long time series and [charts](../data/visualization.md) · cross-country [regression](../econometrics/ols.md) · natural experiments from history, using [difference-in-differences](../econometrics/did.md) and [instrumental variables](../econometrics/iv.md)

**JEL codes:** [N: Economic History](../reference/jel-codes.md#n) · **Leading journals:** see [economics journals](../research/journals.md#top-field-journals)

## Data

| Source | What it has |
|---|---|
| [Maddison Project](https://www.rug.nl/ggdc/historicaldevelopment/maddison/) | GDP per person for most countries, some back to year 1 |
| [Our World in Data](https://ourworldindata.org/economic-growth) | Long-run growth, health and population, easy to download |
| [IPUMS USA](https://usa.ipums.org/) | US census microdata back to 1850 |
| [Jordà-Schularick-Taylor Macrohistory Database](https://www.macrohistory.net/database/) | Financial and macro data for 18 countries since 1870 |

## Starter project: who caught up, and who fell behind?

Use the Maddison Project data, as published by Our World in Data, to compare growth since 1950. Values are GDP per person in 2011 international dollars, adjusted for price differences between countries.

=== "Stata"

    ```stata
    capture mkdir "data"
    capture mkdir "data/raw"
    shell curl -sL -o "data/raw/maddison.csv" "https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database.csv?v=1&csvType=full&useColumnShortNames=true"
    import delimited "data/raw/maddison.csv", clear
    drop if strlen(code) != 3                     // keep countries, not regions

    * Seven countries, 1950 and 2022
    list entity year gdp_per_capita if inlist(entity, "United States", "United Kingdom", ///
        "Japan", "South Korea", "China", "India", "Argentina") & inlist(year, 1950, 2022), sepby(entity)

    * Did poorer countries grow faster?
    keep if inlist(year, 1950, 2022)
    keep code year gdp_per_capita
    reshape wide gdp_per_capita, i(code) j(year)
    drop if missing(gdp_per_capita1950, gdp_per_capita2022)
    gen growth = ((gdp_per_capita2022 / gdp_per_capita1950)^(1/72) - 1) * 100
    gen log_gdp1950 = ln(gdp_per_capita1950)
    regress growth log_gdp1950, vce(robust)
    ```

=== "R"

    ```r
    library(tidyverse)
    library(fixest)

    dir.create("data/raw", recursive = TRUE, showWarnings = FALSE)
    download.file("https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database.csv?v=1&csvType=full&useColumnShortNames=true",
                  "data/raw/maddison.csv", quiet = TRUE)
    maddison <- read_csv("data/raw/maddison.csv") %>%
      filter(nchar(code) == 3)                     # keep countries, not regions

    # Seven countries over time
    countries <- c("United States", "United Kingdom", "Japan", "South Korea",
                   "China", "India", "Argentina")
    maddison %>%
      filter(entity %in% countries, year >= 1900) %>%
      ggplot(aes(year, gdp_per_capita, colour = entity)) +
      geom_line() + scale_y_log10()

    # Did poorer countries grow faster?
    growth <- maddison %>%
      filter(year %in% c(1950, 2022)) %>%
      pivot_wider(id_cols = code, names_from = year, values_from = gdp_per_capita,
                  names_prefix = "gdp") %>%
      drop_na() %>%
      mutate(growth = ((gdp2022 / gdp1950)^(1 / 72) - 1) * 100)

    feols(growth ~ log(gdp1950), data = growth, vcov = "hetero")
    ```

=== "Python"

    ```python
    import numpy as np
    import pandas as pd
    import pyfixest as pf

    maddison = pd.read_csv("https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database.csv?v=1&csvType=full&useColumnShortNames=true")
    maddison = maddison[maddison["code"].str.len() == 3]     # keep countries, not regions

    # Seven countries over time
    countries = ["United States", "United Kingdom", "Japan", "South Korea",
                 "China", "India", "Argentina"]
    wide = maddison[maddison["entity"].isin(countries)].pivot(
        index="year", columns="entity", values="gdp_per_capita")
    wide.loc[1900:].plot(logy=True)

    # Did poorer countries grow faster?
    growth = (maddison[maddison["year"].isin([1950, 2022])]
              .pivot(index="code", columns="year", values="gdp_per_capita").dropna())
    growth.columns = ["gdp1950", "gdp2022"]
    growth["growth"] = ((growth["gdp2022"] / growth["gdp1950"]) ** (1 / 72) - 1) * 100
    growth["log_gdp1950"] = np.log(growth["gdp1950"])
    pf.feols("growth ~ log_gdp1950", data=growth, vcov="hetero").summary()
    ```

**Check:**

| Country | GDP per person, 1950 | 2022 | Average growth per year |
|---|---:|---:|---:|
| South Korea | $998 | $41,321 | 5.3% |
| China | $799 | $19,238 | 4.5% |
| Japan | $3,062 | $38,269 | 3.6% |
| India | $987 | $7,766 | 2.9% |
| United States | $15,240 | $58,487 | 1.9% |
| United Kingdom | $11,061 | $38,407 | 1.7% |
| Argentina | $7,949 | $18,292 | 1.2% |

South Korea and India were equally poor in 1950. By 2022 South Korea was more than five times richer. Argentina was more than twice as rich as Japan in 1950 and is now half as rich.

**Did poor countries catch up in general?** Across 142 countries, the coefficient on 1950 income is about **−0.11** and not significant (R² below 0.01). Some poor countries grew fast, but on average poor countries did **not** grow faster than rich ones. Economists call this the absence of **unconditional convergence**, and explaining it is one of the central puzzles of growth economics.

## More project ideas

1. **Rule of 70.** At 2% growth, income doubles in about 70 / 2 = 35 years. How many times did each country's income double since 1950?
2. **Conditional convergence.** Add schooling or investment from the Penn World Table. Do poor countries catch up once you compare like with like?
3. **The Great Depression.** Use the Macrohistory Database to compare how far output fell, and how fast it recovered, in countries that left the gold standard early or late.
4. **Two thousand years.** Chart Britain, Italy and China since year 1. When did their paths split?

## Well-known economists

| Economist | Known for |
|---|---|
| [Simon Kuznets](https://www.nobelprize.org/prizes/economic-sciences/1971/kuznets/facts/) (Nobel 1971) | National income accounts, and growth and inequality over time |
| [Anna Schwartz](https://en.wikipedia.org/wiki/Anna_Schwartz) | *A Monetary History of the United States*, with Milton Friedman |
| [Robert Fogel](https://www.nobelprize.org/prizes/economic-sciences/1993/fogel/facts/) (Nobel 1993) and [Douglass North](https://www.nobelprize.org/prizes/economic-sciences/1993/north/facts/) (Nobel 1993) | Cliometrics: economic history with data and theory |
| [Claudia Goldin](https://www.nobelprize.org/prizes/economic-sciences/2023/goldin/facts/) (Nobel 2023) | Two centuries of women in the labor market |
| [Robert Allen](https://en.wikipedia.org/wiki/Robert_C._Allen) | Why the Industrial Revolution began in Britain: high wages and cheap energy |
| [Joel Mokyr](https://www.nobelprize.org/prizes/economic-sciences/2025/mokyr/facts/) (Nobel 2025) | The culture of knowledge behind sustained growth |
| [Nathan Nunn](https://en.wikipedia.org/wiki/Nathan_Nunn) | Long-run effects of historical events |

More on the [economists and their ideas](../reference/economists.md) page.

## Classic papers

- Pritchett (1997), "Divergence, Big Time", *Journal of Economic Perspectives*
- Eichengreen and Sachs (1985), "Exchange Rates and Economic Recovery in the 1930s", *Journal of Economic History*
- Nunn (2008), "The Long-Term Effects of Africa's Slave Trades", *Quarterly Journal of Economics*
