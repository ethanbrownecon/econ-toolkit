# Time Series

## Declare a time series
keywords: tsset date monthly lags

```stata
* date: a daily date holding one observation per month
gen ym = mofd(date)
format ym %tm
tsset ym

gen y_lag = L.y
gen y_diff = D.y
tsline y
```

```r
y_ts <- ts(df$y, start = c(2000, 1), frequency = 12)
df$y_lag <- c(NA, head(df$y, -1))
df$y_diff <- c(NA, diff(df$y))
plot(y_ts)
```

```python
import matplotlib.pyplot as plt
import pandas as pd

df["date"] = pd.to_datetime(df["date"])
df = df.set_index("date").asfreq("MS")
df["y_lag"] = df["y"].shift(1)
df["y_diff"] = df["y"].diff()
df["y"].plot()
plt.show()
```

## Unit root tests
keywords: adf dickey fuller kpss phillips perron stationarity

```stata
gen t = _n
tsset t
dfuller y, lags(4) trend
pperron y
dfgls y, maxlag(8)
```

```r
library(tseries)

adf.test(df$y)
pp.test(df$y)
kpss.test(df$y)
```

```python
from statsmodels.tsa.stattools import adfuller, kpss

stat, p, *_ = adfuller(df["y"], regression="ct", autolag="AIC")
print("ADF:", stat, "p:", p)
stat, p, *_ = kpss(df["y"], regression="c", nlags="auto")
print("KPSS:", stat, "p:", p)
```

## Autocorrelation
keywords: acf pacf correlogram ljung box

```stata
gen t = _n
tsset t
ac y
pac y
wntestq y, lags(12)
```

```r
acf(df$y)
pacf(df$y)
Box.test(df$y, lag = 12, type = "Ljung-Box")
```

```python
import matplotlib.pyplot as plt
from statsmodels.graphics.tsaplots import plot_acf, plot_pacf
from statsmodels.stats.diagnostic import acorr_ljungbox

plot_acf(df["y"])
plot_pacf(df["y"])
plt.show()
print(acorr_ljungbox(df["y"], lags=[12]))
```

## ARIMA and forecasts
keywords: arma box jenkins forecast

```stata
gen t = _n
tsset t
arima y, arima(1,0,1)
estat ic

local last = _N
tsappend, add(12)
predict y_fc, y dynamic(`=`last' + 1')
```

```r
library(forecast)

m <- auto.arima(df$y)
summary(m)
fc <- forecast(m, h = 12)
plot(fc)
```

```python
from statsmodels.tsa.arima.model import ARIMA

m = ARIMA(df["y"], order=(1, 0, 1)).fit()
print(m.summary())
print(m.get_forecast(steps=12).summary_frame())
```

## Newey-West standard errors
keywords: hac autocorrelation heteroskedasticity

```stata
gen t = _n
tsset t
newey y x, lag(4)
```

```r
library(sandwich)
library(lmtest)

m <- lm(y ~ x, df)
coeftest(m, vcov = NeweyWest(m, lag = 4, prewhite = FALSE))
```

```python
import statsmodels.formula.api as smf

m = smf.ols("y ~ x", df).fit(cov_type="HAC", cov_kwds={"maxlags": 4})
print(m.summary())
```

## Vector autoregression
keywords: var lag selection stability

```stata
gen t = _n
tsset t
varsoc y x z, maxlag(8)
var y x z, lags(1/2)
varstable
```

```r
library(vars)

data <- df[, c("y", "x", "z")]
VARselect(data, lag.max = 8)$selection
m <- VAR(data, p = 2, type = "const")
summary(m)
roots(m)
```

```python
from statsmodels.tsa.api import VAR

model = VAR(df[["y", "x", "z"]])
print(model.select_order(8).summary())
m = model.fit(2)
print(m.summary())
print(m.is_stable())
```

## Granger causality
keywords: predictive causality

```stata
gen t = _n
tsset t
var y x, lags(1/2)
vargranger
```

```r
library(lmtest)

grangertest(y ~ x, order = 2, data = df)
```

```python
from statsmodels.tsa.api import VAR

m = VAR(df[["y", "x"]]).fit(2)
print(m.test_causality("y", ["x"], kind="f").summary())
```

## Impulse response functions
keywords: irf orthogonalized cholesky shock

```stata
gen t = _n
tsset t
var y x z, lags(1/2)
irf create model1, set(myirf, replace) step(12)
irf graph oirf, impulse(x) response(y)
```

```r
library(vars)

m <- VAR(df[, c("y", "x", "z")], p = 2, type = "const")
response <- irf(m, impulse = "x", response = "y", n.ahead = 12, ortho = TRUE, boot = TRUE, runs = 200)
plot(response)
```

```python
import matplotlib.pyplot as plt
from statsmodels.tsa.api import VAR

m = VAR(df[["y", "x", "z"]]).fit(2)
m.irf(12).plot(orth=True, impulse="x", response="y")
plt.show()
```

## Local projections
keywords: jorda impulse response horizon

```stata
gen t = _n
tsset t
gen horizon = _n - 1 if _n <= 13
gen beta = .
gen se = .

forvalues h = 0/12 {
    quietly newey F`h'.y x L(1/2).y L(1/2).x, lag(`=`h' + 1')
    replace beta = _b[x] if horizon == `h'
    replace se = _se[x] if horizon == `h'
}

gen lo = beta - 1.96 * se
gen hi = beta + 1.96 * se
twoway (rarea lo hi horizon, color(gs13)) (line beta horizon), yline(0) legend(off)
```

```r
library(sandwich)

horizons <- 0:12
lag_k <- function(v, k) c(rep(NA, k), head(v, -k))
data <- data.frame(x = df$x, y1 = lag_k(df$y, 1), y2 = lag_k(df$y, 2),
                   x1 = lag_k(df$x, 1), x2 = lag_k(df$x, 2))

results <- sapply(horizons, function(h) {
  data$lead <- c(df$y[(1 + h):nrow(df)], rep(NA, h))
  m <- lm(lead ~ x + y1 + y2 + x1 + x2, data)
  c(beta = coef(m)[["x"]], se = sqrt(NeweyWest(m, lag = h + 1, prewhite = FALSE)["x", "x"]))
})

matplot(horizons, cbind(results["beta", ], results["beta", ] - 1.96 * results["se", ],
        results["beta", ] + 1.96 * results["se", ]), type = "l", lty = c(1, 2, 2), col = 1,
        xlab = "Horizon", ylab = "Response")
abline(h = 0)
```

```python
import matplotlib.pyplot as plt
import numpy as np
import statsmodels.api as sm

X = sm.add_constant(df[["x"]].assign(
    y1=df["y"].shift(1), y2=df["y"].shift(2), x1=df["x"].shift(1), x2=df["x"].shift(2)))

beta, se = [], []
for h in range(13):
    data = X.assign(lead=df["y"].shift(-h)).dropna()
    m = sm.OLS(data["lead"], data.drop(columns="lead")).fit(cov_type="HAC", cov_kwds={"maxlags": h + 1})
    beta.append(m.params["x"])
    se.append(m.bse["x"])

beta, se, horizon = np.array(beta), np.array(se), np.arange(13)
plt.fill_between(horizon, beta - 1.96 * se, beta + 1.96 * se, alpha=0.3)
plt.plot(horizon, beta)
plt.axhline(0, color="black")
plt.show()
```

## Hodrick-Prescott filter
keywords: detrend cycle trend hp

```stata
gen t = _n
tsset t
tsfilter hp y_cycle = y, smooth(129600) trend(y_trend)
```

```r
library(mFilter)

# 129600 for monthly data, 1600 for quarterly, 6.25 for annual
hp <- hpfilter(df$y, freq = 129600, type = "lambda")
df$y_trend <- as.numeric(hp$trend)
df$y_cycle <- as.numeric(hp$cycle)
```

```python
from statsmodels.tsa.filters.hp_filter import hpfilter

# 129600 for monthly data, 1600 for quarterly, 6.25 for annual
df["y_cycle"], df["y_trend"] = hpfilter(df["y"], lamb=129600)
```

## GARCH volatility
keywords: arch conditional variance finance

```stata
gen t = _n
tsset t
arch y, arch(1) garch(1)
predict cond_var, variance
```

```r
library(rugarch)

spec <- ugarchspec(variance.model = list(model = "sGARCH", garchOrder = c(1, 1)),
                   mean.model = list(armaOrder = c(0, 0), include.mean = TRUE))
m <- ugarchfit(spec, df$y)
m
df$cond_vol <- as.numeric(sigma(m))
```

```python
from arch import arch_model

m = arch_model(df["y"], mean="Constant", vol="GARCH", p=1, q=1).fit(disp="off")
print(m.summary())
df["cond_vol"] = m.conditional_volatility
```
