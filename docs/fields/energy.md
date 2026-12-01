# Energy and agricultural economics

Energy economics studies markets for oil, gas, electricity and renewables. Agricultural economics studies food production, farm incomes and food prices. Both deal with commodities whose prices swing with weather, geopolitics and policy, and both matter directly for household budgets.

## Big questions

- How quickly do changes in oil prices reach the gas pump?
- How will the shift to renewable energy change electricity markets?
- Do fuel taxes and fuel-efficiency standards reduce emissions?
- How do droughts, heat and climate change affect crop yields?
- What drives food prices, and who is hurt when they spike?

## Methods you will use

Time-series [regression](../econometrics/ols.md) with changes and lags · [panel data](../econometrics/panel.md) across counties or plants · [difference-in-differences](../econometrics/did.md) around policy changes · weather as a natural experiment

**JEL codes:** [Q4](../reference/jel-codes.md#q) energy, [Q1](../reference/jel-codes.md#q) agriculture · **Leading journals:** see [economics journals](../research/journals.md#top-field-journals)

## Data

| Source | What it has |
|---|---|
| [EIA Open Data](https://www.eia.gov/opendata/) | US energy prices, production and consumption |
| [FRED](https://fred.stlouisfed.org/) | Oil, gas and commodity prices |
| [USDA Economic Research Service](https://www.ers.usda.gov/data-products/) | Farm income, food prices and agricultural trade |
| [USDA NASS Quick Stats](https://quickstats.nass.usda.gov/) | Crop yields and acreage by county and year |

## Starter project: from crude oil to the gas pump

A barrel of crude oil holds 42 gallons, so a $1 rise in oil should add about 1/42 of a dollar, or **2.4 cents**, to a gallon of gasoline. Is that what happens? Use monthly FRED data since 1986.

| FRED code | Series |
|---|---|
| `APU000074714` | Average US price of regular gasoline, dollars per gallon |
| `MCOILWTICO` | West Texas Intermediate crude oil, dollars per barrel |

=== "Stata"

    ```stata
    capture mkdir "data"
    capture mkdir "data/raw"

    capture program drop fred
    program define fred
        args series
        local file "data/raw/`series'.csv"
        capture confirm file "`file'"
        if _rc shell curl -sL -o "`file'" "https://fred.stlouisfed.org/graph/fredgraph.csv?id=`series'"
        import delimited "`file'", clear
        gen month = mofd(date(observation_date, "YMD"))
        format month %tm
        drop observation_date
    end

    fred MCOILWTICO
    tempfile oil
    save `oil'
    fred APU000074714
    merge 1:1 month using `oil', keep(match) nogenerate
    rename apu000074714 gas
    rename mcoilwtico oil
    tsset month

    regress gas oil, vce(robust)                         // levels
    regress D.gas D.oil L.D.oil, vce(robust)             // monthly changes, with a lag
    ```

=== "R"

    ```r
    library(tidyverse)
    library(fixest)

    dir.create("data/raw", recursive = TRUE, showWarnings = FALSE)
    fred <- function(series) {
      file <- file.path("data/raw", paste0(series, ".csv"))
      if (!file.exists(file)) {
        download.file(paste0("https://fred.stlouisfed.org/graph/fredgraph.csv?id=", series),
                      file, quiet = TRUE)
      }
      read_csv(file, show_col_types = FALSE) %>% rename(date = observation_date)
    }

    fuel <- fred("APU000074714") %>%
      inner_join(fred("MCOILWTICO"), by = "date") %>%
      rename(gas = APU000074714, oil = MCOILWTICO) %>%
      arrange(date) %>%
      mutate(d_gas = gas - lag(gas), d_oil = oil - lag(oil), d_oil_1 = lag(d_oil))

    feols(gas ~ oil, data = fuel, vcov = "hetero")                    # levels
    feols(d_gas ~ d_oil + d_oil_1, data = fuel, vcov = "hetero")      # monthly changes, with a lag
    ```

=== "Python"

    ```python
    import urllib.request
    from pathlib import Path

    import pandas as pd
    import pyfixest as pf

    RAW = Path("data/raw")
    RAW.mkdir(parents=True, exist_ok=True)

    def fred(series):
        file = RAW / f"{series}.csv"
        if not file.exists():
            urllib.request.urlretrieve(
                f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={series}", file)
        return (pd.read_csv(file, parse_dates=["observation_date"])
                .rename(columns={"observation_date": "date"}))

    fuel = (fred("APU000074714").merge(fred("MCOILWTICO"), on="date")
            .rename(columns={"APU000074714": "gas", "MCOILWTICO": "oil"})
            .sort_values("date"))
    fuel["d_gas"] = fuel["gas"].diff()
    fuel["d_oil"] = fuel["oil"].diff()
    fuel["d_oil_1"] = fuel["d_oil"].shift(1)

    pf.feols("gas ~ oil", data=fuel, vcov="hetero").summary()                         # levels
    pf.feols("d_gas ~ d_oil + d_oil_1", data=fuel.dropna(), vcov="hetero").summary()  # changes
    ```

**Check:** 490 months, from January 1986 to October 2026.

| Model | Pass-through per $1 per barrel |
|---|---:|
| Levels | 3.3 cents (R² 0.92) |
| Monthly changes: same month | 1.8 cents |
| Monthly changes: one month later | 1.1 cents |

The levels regression says 3.3 cents, more than the 2.4 cents of mechanical pass-through. But both prices drift upward over 40 years for many reasons, such as general inflation and refining costs, and a levels regression mixes those trends in. The regression in **changes** removes the trends: about 1.8 cents in the first month and 1.1 cents the next, about 2.8 cents in total. Gas prices respond to oil within about two months.

## More project ideas

1. **Rockets and feathers.** Do gas prices rise faster when oil goes up than they fall when oil goes down? Split `d_oil` into increases and decreases. In this monthly national data the difference is small. Try weekly data (`GASREGW`).
2. **Electricity and renewables.** Use EIA data to relate state wind and solar shares to wholesale electricity prices.
3. **Heat and crops.** Combine USDA NASS county corn yields with NOAA temperature data. How much do days above 30°C reduce yields?
4. **Food prices.** Use FRED to compare the food CPI with fertilizer and diesel prices during the 2021–2022 surge.

## Well-known economists

| Economist | Known for |
|---|---|
| [Harold Hotelling](https://en.wikipedia.org/wiki/Harold_Hotelling) | How exhaustible resources such as oil should be priced and used over time |
| [Theodore Schultz](https://www.nobelprize.org/prizes/economic-sciences/1979/schultz/facts/) (Nobel 1979) | Agriculture and farmers' human capital in development |
| [Zvi Griliches](https://en.wikipedia.org/wiki/Zvi_Griliches) | How farmers adopted hybrid corn: a classic study of technology diffusion |
| [James Hamilton](https://en.wikipedia.org/wiki/James_D._Hamilton) | Oil price shocks and recessions |
| [Severin Borenstein](https://en.wikipedia.org/wiki/Severin_Borenstein) | How electricity markets work, and how they can be manipulated |
| [William Nordhaus](https://www.nobelprize.org/prizes/economic-sciences/2018/nordhaus/facts/) (Nobel 2018) | Climate change and energy policy |

More on the [economists and their ideas](../reference/economists.md) page.

## Classic papers

- Borenstein, Cameron and Gilbert (1997), "Do Gasoline Prices Respond Asymmetrically to Crude Oil Price Changes?", *Quarterly Journal of Economics*
- Hamilton (1983), "Oil and the Macroeconomy since World War II", *Journal of Political Economy*
- Schlenker and Roberts (2009), "Nonlinear Temperature Effects Indicate Severe Damages to U.S. Crop Yields under Climate Change", *Proceedings of the National Academy of Sciences*
