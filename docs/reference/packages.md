# Package glossary

The packages economists use most, by task, in R, Python and Stata. Use it to find the right tool, or to find the equivalent of a package you already know in another language. Packages in **bold** are used in this book's examples.

!!! info "How to install a package"
    | Language | Install once | Load in each script |
    |---|---|---|
    | R | `install.packages("fixest")` | `library(fixest)` |
    | Python | `pip install pyfixest` in a terminal | `import pyfixest as pf` |
    | Stata | `ssc install reghdfe` (some use `net install`) | Nothing: installed commands are always available |

    *Built in* means the command comes with the language, with nothing to install. For a full project, record your packages and versions: see [reproducible research](../research/reproducibility.md).

## Loading and saving data

| Task | R | Python | Stata |
|---|---|---|---|
| CSV files | **readr** (`read_csv`) | **pandas** (`read_csv`) | `import delimited` (built in) |
| Stata, SPSS and SAS files | **haven** | **pandas** (`read_stata`), pyreadstat | `use` (built in) |
| Excel files | readxl, writexl | **pandas** with openpyxl | `import excel` (built in) |
| Large files, Parquet | arrow, data.table (`fread`) | pyarrow, polars | `use` with `if`/`in` to load part of a file |
| Databases and SQL | DBI, **duckdb** | **duckdb**, sqlite3 (built in) | `odbc` (built in) |

## Cleaning and reshaping data

| Task | R | Python | Stata |
|---|---|---|---|
| Filter, create and summarize variables | **dplyr** | **pandas** | `keep`, `gen`, `egen`, `collapse` (built in) |
| Reshape wide and long | **tidyr** | **pandas** (`melt`, `pivot`) | `reshape` (built in) |
| Fast work on large data | data.table | polars | gtools |
| Dates | **lubridate** | **pandas** (`to_datetime`) | `date()`, `mdy()` and friends (built in) |
| Text | stringr | **pandas** `.str`, re (built in) | `strpos()`, `regexm()` (built in) |
| The whole toolkit at once | **tidyverse** | | |

## Regression

| Task | R | Python | Stata |
|---|---|---|---|
| OLS with robust or clustered errors | **fixest**, estimatr, `lm` (built in) | **pyfixest**, **statsmodels** | `regress`, `vce(robust)` (built in) |
| Many fixed effects | **fixest** | **pyfixest** | **reghdfe** (needs ftools) |
| Logit and probit | `glm` (built in) | **statsmodels** | `logit`, `probit` (built in) |
| Marginal effects | **marginaleffects** | **statsmodels** (`get_margeff`), marginaleffects | `margins` (built in) |
| Panel data, random effects | **plm**, fixest | linearmodels, pyfixest | `xtreg` (built in) |
| Instrumental variables | **fixest**, ivreg | **pyfixest**, linearmodels | `ivregress` (built in), ivreg2, ivreghdfe |
| Extra standard error options | sandwich, clubSandwich | wildboottest | boottest |
| Regression tables | **fixest** (`etable`), modelsummary | **pyfixest** (`etable`), stargazer | **estout** (`esttab`), outreg2, `etable` (built in) |

See [linear regression](../econometrics/ols.md), [logit and probit](../econometrics/logit.md), [panel data](../econometrics/panel.md) and [instrumental variables](../econometrics/iv.md).

## Causal inference designs

| Design | R | Python | Stata |
|---|---|---|---|
| Difference-in-differences, staggered timing | **did** (Callaway and Sant'Anna), fixest (`sunab`), didimputation | **csdid**, pyfixest (`did2s`), differences | **csdid**, did_imputation, eventstudyinteract, jwdid |
| Sensitivity to parallel trends | HonestDiD | | honestdid |
| Synthetic control | Synth, tidysynth | pysyncon | synth, synth_runner |
| Synthetic difference-in-differences | **synthdid** | | **sdid** |
| Regression discontinuity | **rdrobust**, **rddensity** | **rdrobust**, rddensity | **rdrobust**, **rddensity** |
| Matching and weighting | **MatchIt**, WeightIt, cobalt | scikit-learn (nearest neighbors), DoWhy | `teffects` (built in), psmatch2, kmatch |
| Machine learning for causal effects | grf, DoubleML | econml, DoubleML | ddml |

See the chapters on [difference-in-differences](../econometrics/did.md), [synthetic control](../econometrics/synthetic.md), [regression discontinuity](../econometrics/rd.md) and [matching](../econometrics/matching.md).

## Time series

| Task | R | Python | Stata |
|---|---|---|---|
| Set up and plot time series | tsibble, `ts` (built in) | **pandas** | `tsset`, `tsline` (built in) |
| ARIMA and forecasting | forecast, fable | statsmodels (`tsa`) | `arima` (built in) |
| Unit roots and cointegration | urca, tseries | statsmodels | `dfuller`, `vecrank` (built in) |
| Vector autoregressions | vars | statsmodels (`VAR`) | `var`, `svar` (built in) |
| Volatility (GARCH) | rugarch | arch | `arch` (built in) |

## Charts and maps

| Task | R | Python | Stata |
|---|---|---|---|
| Charts | **ggplot2** | **matplotlib**, seaborn, plotnine | `graph`, `twoway` (built in) |
| Binned scatter plots | binsreg | binsreg | **binscatter**, binsreg |
| Coefficient and event-study plots | **fixest** (`iplot`), modelsummary | pyfixest (`iplot`) | coefplot |
| Better-looking graph styles | ggthemes | | schemepack |
| Interactive charts | plotly | plotly | |
| Maps | sf, tmap, tigris | geopandas, folium | spmap |

See [visualize data](../data/visualization.md).

## Getting data from the web

| Task | R | Python | Stata |
|---|---|---|---|
| Call an API | **httr2**, jsonlite | **requests** | `import delimited` from a URL, `shell curl` |
| FRED | fredr | fredapi | `import fred` (built in), freduse |
| World Bank | **WDI** | **wbgapi** | **wbopendata** |
| US Census | tidycensus | census | |
| Scrape web pages | **rvest**, polite | **requests**, **BeautifulSoup** | Use R or Python |
| Pages built with JavaScript | chromote | playwright, selenium | Use R or Python |

See [APIs](../data/apis.md) and [web scraping](../data/scraping.md).

## Machine learning and text

| Task | R | Python | Stata |
|---|---|---|---|
| Lasso and ridge | **glmnet** | **scikit-learn** | `lasso` (built in) |
| Random forests and boosting | **ranger**, xgboost | **scikit-learn**, xgboost | pystacked |
| A full modeling workflow | tidymodels | **scikit-learn** | |
| Model evaluation | **pROC**, yardstick | **scikit-learn** (`metrics`) | `lroc` (built in) |
| Text analysis | quanteda, tidytext | spaCy, nltk, scikit-learn | Use R or Python |

See [machine learning](../econometrics/machine-learning.md).

## Surveys and experiments

| Task | R | Python | Stata |
|---|---|---|---|
| Survey weights and designs | survey, srvyr | samplics | `svyset`, `svy:` (built in) |
| Power calculations | **pwr**, DeclareDesign | **statsmodels** (`stats.power`) | `power` (built in) |
| Random assignment | **randomizr** | numpy (`random`) | randtreat, `sample` (built in) |
| Run lab experiments | | **oTree** | z-Tree data with **ztree2stata** |

See [design, power and randomization](../experiments/design.md), [oTree](../experiments/otree.md) and [z-Tree](../experiments/ztree.md).

## Reports and reproducibility

| Task | R | Python | Stata |
|---|---|---|---|
| Notebooks and reports | Quarto, R Markdown | **Jupyter**, Quarto | `dyndoc` (built in), nbstata for Jupyter |
| Record package versions | renv | venv with `requirements.txt`, uv | **require**, a project `ado` folder |
| File paths that work on any computer | here | pathlib (built in) | globals set in a **master do-file** |
| Run a whole pipeline in order | targets | snakemake | a **master do-file** |

See [reproducible research](../research/reproducibility.md) and the [project templates](../templates/index.md).

## Practice datasets

| Task | R | Python | Stata |
|---|---|---|---|
| Wooldridge textbook data | **wooldridge** | **wooldridge** | **bcuse** |
| *The Effect* teaching data | causaldata | causaldata | causaldata |
| Stata's example data | haven (`read_dta` from a URL) | pandas (`read_stata` from a URL) | `sysuse`, `webuse` (built in) |

See [datasets](../data/datasets.md).
