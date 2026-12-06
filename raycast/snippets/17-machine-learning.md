# Machine Learning

## Train and test split
keywords: holdout sample out-of-sample rmse

```stata
set seed 12345
gen train = runiform() < 0.8

regress y x1 x2 x3 if train
predict yhat
gen sqerr = (y - yhat)^2
quietly summarize sqerr if !train
display "Test RMSE: " sqrt(r(mean))
```

```r
set.seed(12345)
train <- runif(nrow(df)) < 0.8

m <- lm(y ~ x1 + x2 + x3, data = df[train, ])
pred <- predict(m, df[!train, ])
sqrt(mean((df$y[!train] - pred)^2, na.rm = TRUE))
```

```python
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(df[["x1", "x2", "x3"]], df["y"], test_size=0.2, random_state=1)
m = LinearRegression().fit(X_train, y_train)
print("Test RMSE:", mean_squared_error(y_test, m.predict(X_test)) ** 0.5)
```

## Lasso with cross-validation
keywords: regularization variable selection penalty

```stata
lasso linear y x1 x2 x3 z z2, selection(cv) rseed(12345)
lassocoef, display(coef, postselection)
cvplot
```

```r
library(glmnet)

set.seed(12345)
X <- as.matrix(df[, c("x1", "x2", "x3", "z", "z2")])
cv <- cv.glmnet(X, df$y, alpha = 1, nfolds = 10)
plot(cv)
coef(cv, s = "lambda.min")
```

```python
from sklearn.linear_model import LassoCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

cols = ["x1", "x2", "x3", "z", "z2"]
model = make_pipeline(StandardScaler(), LassoCV(cv=10, random_state=1)).fit(df[cols], df["y"])
print(dict(zip(cols, model[-1].coef_.round(4))))
```

## Ridge and elastic net
keywords: regularization shrinkage

```stata
elasticnet linear y x1 x2 x3 z z2, selection(cv) alphas(0 0.5 1) rseed(12345)
lassoknots
```

```r
library(glmnet)

set.seed(12345)
X <- as.matrix(df[, c("x1", "x2", "x3", "z", "z2")])
ridge <- cv.glmnet(X, df$y, alpha = 0)
enet <- cv.glmnet(X, df$y, alpha = 0.5)
coef(ridge, s = "lambda.min")
coef(enet, s = "lambda.min")
```

```python
import numpy as np
from sklearn.linear_model import ElasticNetCV, RidgeCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = df[["x1", "x2", "x3", "z", "z2"]], df["y"]
ridge = make_pipeline(StandardScaler(), RidgeCV(alphas=np.logspace(-3, 3, 50))).fit(X, y)
enet = make_pipeline(StandardScaler(), ElasticNetCV(l1_ratio=0.5, cv=10)).fit(X, y)
print(ridge[-1].coef_, enet[-1].coef_)
```

## Random forest
keywords: trees ensemble importance

```python
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import cross_val_score

cols = ["x1", "x2", "x3", "z"]
forest = RandomForestRegressor(n_estimators=500, min_samples_leaf=5, random_state=1)
print(cross_val_score(forest, df[cols], df["y"], cv=5, scoring="r2").mean())
forest.fit(df[cols], df["y"])
print(dict(zip(cols, forest.feature_importances_.round(3))))
```

```r
library(ranger)

forest <- ranger(y ~ x1 + x2 + x3 + z, data = df, num.trees = 500, min.node.size = 5,
                 importance = "permutation", seed = 1)
forest$r.squared
importance(forest)
```

## k-fold cross-validation
keywords: cv model comparison mse

```stata
set seed 12345
gen u = runiform()
sort u
gen fold = mod(_n, 5) + 1
gen sqerr = .

forvalues k = 1/5 {
    quietly regress y x1 x2 x3 if fold != `k'
    quietly predict yhat if fold == `k'
    quietly replace sqerr = (y - yhat)^2 if fold == `k'
    drop yhat
}
summarize sqerr
display "CV RMSE: " sqrt(r(mean))
```

```r
set.seed(12345)
fold <- sample(rep(1:5, length.out = nrow(df)))

errors <- unlist(lapply(1:5, function(k) {
  m <- lm(y ~ x1 + x2 + x3, data = df[fold != k, ])
  df$y[fold == k] - predict(m, df[fold == k, ])
}))
sqrt(mean(errors^2, na.rm = TRUE))
```

```python
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score

folds = KFold(n_splits=5, shuffle=True, random_state=1)
scores = cross_val_score(LinearRegression(), df[["x1", "x2", "x3"]], df["y"],
                         cv=folds, scoring="neg_mean_squared_error")
print("CV RMSE:", (-scores.mean()) ** 0.5)
```

## Double machine learning
keywords: dml partially linear post-double selection

```stata
* Lasso-based partialling-out for a partially linear model
poregress y d, controls(x1 x2 x3 z2) selection(cv) rseed(12345)
```

```r
library(DoubleML)
library(mlr3)
library(mlr3learners)

set.seed(12345)
data <- double_ml_data_from_data_frame(as.data.frame(df[, c("y", "d", "x1", "x2", "x3")]),
                                       y_col = "y", d_cols = "d")
learner <- lrn("regr.ranger", num.trees = 200)
m <- DoubleMLPLR$new(data, ml_l = learner$clone(), ml_m = learner$clone(), n_folds = 5)
m$fit()
m$summary()
```

```python
import doubleml as dml
from sklearn.ensemble import RandomForestRegressor

data = dml.DoubleMLData(df[["y", "d", "x1", "x2", "x3"]], y_col="y", d_cols="d")
learner = RandomForestRegressor(n_estimators=200, min_samples_leaf=5, random_state=1)
m = dml.DoubleMLPLR(data, ml_l=learner, ml_m=learner, n_folds=5).fit()
print(m.summary)
```
