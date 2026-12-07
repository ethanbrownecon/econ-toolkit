# R

## Help and setup

### help
Open the documentation for a function.
alias: ?
ref: utils::help
run: no
```r
?lm
help(package = "fixest")
??"regression discontinuity"   # search all help pages
```

### install.packages
Install packages from CRAN.
ref: utils::install.packages
run: no
```r
install.packages(c("tidyverse", "fixest", "modelsummary"))
update.packages(ask = FALSE)
```

### library
Load an installed package.
ref: base::library
```r
library(dplyr)
requireNamespace("fixest", quietly = TRUE)   # check without loading
```

### getwd
Show or change the working folder.
ref: base::getwd
run: no
```r
getwd()
setwd("path/to/project")
```
note: An RStudio project or the here package is safer than setwd().

### list.files
List files in a folder.
ref: base::list.files
```r
list.files("monthly", pattern = "\\.csv$", full.names = TRUE)
```

### dir.create
Create a folder.
ref: base::files2
```r
dir.create("output", showWarnings = FALSE)
```

### set.seed
Fix the random number sequence so results can be reproduced.
ref: base::Random
```r
set.seed(12345)
```

### rm
Remove objects from memory.
ref: base::rm
```r
a <- 1
rm(a)
```

### sessionInfo
List the R version and loaded package versions.
ref: utils::sessionInfo
```r
sessionInfo()
```

## Load and save

### read_csv
Read a CSV file.
ref: readr::read_delim
```r
data <- read_csv("data.csv", show_col_types = FALSE)
read_csv("data.csv", col_select = c(id, year, y), n_max = 100)
```

### write_csv
Write a CSV file.
ref: readr::write_delim
```r
write_csv(df, "out.csv")
```

### read_excel
Read an Excel sheet.
ref: readxl::read_excel
```r
library(readxl)
read_excel("data.xlsx", sheet = "Sheet1")
```

### read_dta
Read a Stata dataset.
ref: haven::read_dta
```r
library(haven)
data <- read_dta("data.dta")
```

### write_dta
Write a Stata dataset.
ref: haven::read_dta
```r
library(haven)
write_dta(df, "out.dta")
```

### saveRDS and readRDS
Save one R object exactly, and read it back.
ref: base::readRDS
```r
saveRDS(df, "df.rds")
df <- readRDS("df.rds")
```

### fread
Very fast reading of large files.
ref: data.table::fread
```r
library(data.table)
dt <- fread("data.csv")
```

### fwrite
Very fast writing of large files.
ref: data.table::fwrite
```r
library(data.table)
fwrite(df, "out.csv")
```

## Look at data

### glimpse
Compact view of every column and its type.
ref: dplyr::reexports
```r
glimpse(df)
```

### head and tail
First or last rows.
ref: utils::head
```r
head(df, 10)
tail(df, 5)
```

### str
Structure of any object.
ref: utils::str
```r
str(df, max.level = 1)
```

### summary
Summary statistics for each column, or the results of a model.
ref: base::summary
```r
summary(df)
summary(df$y)
```

### dim, nrow, ncol, names
Size and column names.
ref: base::dim
keywords: columns rows shape
```r
dim(df)
nrow(df)
names(df)
```

### View
Open the data viewer.
ref: utils::View
run: no
```r
View(df)
```

### is.na
Count and locate missing values.
ref: base::NA
keywords: missing
```r
colSums(is.na(df))
sum(is.na(df$y))
mean(is.na(df$y_sel))
```

### complete.cases
Keep rows with no missing values.
ref: stats::complete.cases
```r
clean <- df[complete.cases(df[, c("y", "x1")]), ]
```

### duplicated
Find repeated rows or keys.
ref: base::duplicated
```r
sum(duplicated(df))
df |> count(id, year) |> filter(n > 1)
```

### unique and n_distinct
Distinct values and how many there are.
ref: dplyr::n_distinct
```r
unique(df$year)
n_distinct(df$id)
```

### stopifnot
Stop with an error if a check fails.
ref: base::stopifnot
keywords: assert
```r
stopifnot(all(df$year >= 2001), !anyDuplicated(df[c("id", "year")]))
```

## Create and change variables

### mutate
Add or change columns.
ref: dplyr::mutate
keywords: generate new variable
```r
df <- df |> mutate(
  ly = if_else(y > 0, log(abs(y)), NA_real_),
  x1sq = x1^2,
  high = as.integer(y > 1)
)
```

### group_by
Do the next steps separately for each group.
ref: dplyr::group_by
```r
df |> group_by(g) |> mutate(mean_y = mean(y), dev = y - mean_y) |> ungroup()
df |> mutate(mean_y = mean(y), .by = g)   # same, without ungroup()
```

### lag and lead
Previous or next value within each unit.
ref: dplyr::lead-lag
keywords: panel difference
```r
df |>
  arrange(id, year) |>
  mutate(lag_y = lag(y), lead_y = lead(y), dy = y - lag(y), .by = id)
```

### case_when
Many if-else conditions in order.
ref: dplyr::case_when
```r
df |> mutate(size = case_when(x1 < -1 ~ "low", x1 > 1 ~ "high", .default = "middle"))
```

### if_else
A strict vectorized if-else.
ref: dplyr::if_else
```r
df |> mutate(sign = if_else(y > 0, "positive", "other"))
```

### across
Apply the same function to several columns.
ref: dplyr::across
```r
df |> mutate(across(c(x1, x2, x3), ~ as.numeric(scale(.x)), .names = "std_{.col}"))
```

### rename
Rename columns.
ref: dplyr::rename
```r
df |> rename(income = x1, age = x2)
df |> rename_with(toupper)
```

### select
Keep, drop or reorder columns.
ref: dplyr::select
```r
df |> select(id, year, y)
df |> select(-x3)
df |> select(starts_with("x"), where(is.numeric))
```

### filter
Keep rows that meet conditions.
ref: dplyr::filter
```r
df |> filter(year >= 2003, g %in% c(1, 2, 3))
df |> filter(!is.na(y) | d == 1)
```

### arrange
Sort rows.
ref: dplyr::arrange
```r
df |> arrange(g, desc(y))
```

### slice
Pick rows by position, or the top rows per group.
ref: dplyr::slice
```r
df |> slice_max(y, n = 3, by = g)
df |> slice_sample(n = 100)
```

### relocate
Move columns.
ref: dplyr::relocate
```r
df |> relocate(d, .after = id)
```

### factor
Categorical variable with labels and a reference level.
ref: base::factor
keywords: dummy encode
```r
f <- factor(df$cat, levels = 1:3, labels = c("A", "B", "C"))
relevel(f, ref = "B")
```

### fct_reorder
Order factor levels by another variable.
ref: forcats::fct_reorder
```r
df |> mutate(group = fct_reorder(factor(g), y, .fun = median))
```

### cut
Bin a numeric variable.
ref: base::cut
keywords: intervals
```r
cut(df$x1, breaks = c(-Inf, -1, 0, 1, Inf))
```

### ntile
Split into equal-sized groups such as quartiles.
ref: dplyr::ntile
keywords: quantile decile
```r
df |> mutate(quartile = ntile(x1, 4))
```

### quantile
Percentiles of a variable.
ref: stats::quantile
```r
quantile(df$y, c(0.01, 0.5, 0.99), na.rm = TRUE)
```

### winsorize
Cap extreme values with quantile, pmin and pmax.
ref: base::Extremes
keywords: outliers trim
```r
limits <- quantile(df$y, c(0.01, 0.99), na.rm = TRUE)
df <- df |> mutate(y_w = pmin(pmax(y, limits[1]), limits[2]))
```

### recode with if_else and match
Map old values to new ones.
ref: dplyr::recode
```r
df |> mutate(label = c("low", "mid", "high")[match(cat, 1:3)])
```

### coalesce
First non-missing value across vectors.
ref: dplyr::coalesce
keywords: fill missing
```r
df |> mutate(y_filled = coalesce(y_sel, 0))
```

### as.numeric
Convert between types.
ref: base::numeric
```r
as.numeric("3.5")
as.character(10)
as.integer(TRUE)
parse_number(df$value_str)   # "$1,001" becomes 1001
```

## Strings and dates

### str_detect
Test whether text contains a pattern.
ref: stringr::str_detect
```r
sum(str_detect(df$name, "Lee"))
```

### str_replace
Replace text.
ref: stringr::str_replace
```r
str_replace(df$date_str, "-", "/")      # first match
str_replace_all(df$date_str, "-", "")   # every match
```

### str_extract
Pull out the part that matches a regular expression.
ref: stringr::str_extract
```r
str_extract(df$date_str, "^\\d{4}")
```

### str_trim and str_squish
Remove extra spaces.
ref: stringr::str_trim
```r
str_squish(df$name)
```

### str_to_lower
Change case.
ref: stringr::case
```r
str_to_lower(df$name)
str_to_title(df$name)
```

### str_split
Break text into pieces.
ref: stringr::str_split
```r
str_split_fixed(df$date_str, "-", 3)
```

### separate_wider_delim
Split one column into several.
ref: tidyr::separate_wider_delim
```r
df |> separate_wider_delim(date_str, delim = "-", names = c("yr", "mo", "dy"))
```

### paste
Join text.
ref: base::paste
keywords: concatenate
```r
paste(df$name, df$year, sep = "_")
paste0("var_", 1:3)
str_c("a", "b", sep = "-")
```

### sprintf
Format numbers inside text.
ref: base::sprintf
```r
sprintf("Mean = %.3f, N = %d", mean(df$y), nrow(df))
```

### substr
Take part of a string.
ref: base::substr
```r
substr(df$name, 1, 3)
```

### as.Date
Convert text to a date.
ref: base::as.Date
```r
day <- as.Date(df$date_str)
as.Date("15/03/2020", format = "%d/%m/%Y")
```

### ymd
Parse dates without writing a format.
ref: lubridate::ymd
```r
library(lubridate)
ymd("2020-03-15")
mdy("March 15, 2020")
```

### year, month, quarter
Parts of a date.
ref: lubridate::year
```r
library(lubridate)
day <- ymd(df$date_str)
year(day)
month(day, label = TRUE)
quarter(day, with_year = TRUE)
floor_date(day, "month")
```

## Combine and reshape

### left_join
Add columns from another table, keeping every row of the first.
ref: dplyr::mutate-joins
keywords: merge
```r
groups <- read_csv("groups.csv", show_col_types = FALSE)
merged <- df |> left_join(groups, by = "g", relationship = "many-to-one")
```

### inner_join and full_join
Keep only matches, or keep everything.
ref: dplyr::mutate-joins
```r
groups <- read_csv("groups.csv", show_col_types = FALSE)
df |> inner_join(groups, by = "g")
df |> full_join(groups, by = "g")
```

### anti_join
Rows with no match, useful for checking a merge.
ref: dplyr::filter-joins
keywords: semi_join unmatched
```r
groups <- read_csv("groups.csv", show_col_types = FALSE)
df |> anti_join(groups, by = "g")
df |> semi_join(groups, by = "g")
```

### bind_rows
Stack tables.
ref: dplyr::bind_rows
keywords: append union
```r
bind_rows(first = head(df), second = tail(df), .id = "source")
```

### bind_cols
Put tables side by side. Rows are matched by position only.
ref: dplyr::bind_cols
```r
bind_cols(select(df, id), select(df, y))
```

### pivot_longer
Turn columns into rows.
ref: tidyr::pivot_longer
keywords: reshape melt gather
```r
wide <- read_csv("wide.csv", show_col_types = FALSE)
long <- wide |> pivot_longer(starts_with("inc"), names_to = "year", names_prefix = "inc", values_to = "inc")
```

### pivot_wider
Turn rows into columns.
ref: tidyr::pivot_wider
keywords: reshape cast spread
```r
df |> select(id, year, y) |> pivot_wider(names_from = year, values_from = y, names_prefix = "y")
```

### complete
Add rows so every combination exists.
ref: tidyr::complete
keywords: balance panel
```r
df |> complete(id, year)
```

### drop_na and replace_na
Remove or fill missing values.
ref: tidyr::drop_na
```r
df |> drop_na(y, x1)
df |> mutate(y_sel = replace_na(y_sel, 0))
```

### fill
Carry the last value forward.
ref: tidyr::fill
```r
df |> group_by(id) |> fill(y_sel, .direction = "down") |> ungroup()
```

### map and list_rbind
Apply a function to many items, such as files, and stack the results.
ref: purrr::map
keywords: loop read folder
```r
files <- list.files("monthly", pattern = "csv$", full.names = TRUE)
all <- files |> map(\(f) read_csv(f, show_col_types = FALSE)) |> list_rbind()
```

## Summarize and tabulate

### summarise
One row of statistics per group.
alias: summarize
ref: dplyr::summarise
keywords: collapse aggregate
```r
df |> summarise(mean_y = mean(y), sd_y = sd(y), n = n(), .by = c(g, year))
```

### count
Frequency table.
ref: dplyr::count
keywords: tabulate
```r
df |> count(cat, d, sort = TRUE)
```

### table and prop.table
Cross-tabulation and shares.
ref: base::table
```r
t <- table(df$cat, df$d)
prop.table(t, margin = 1)
addmargins(t)
```

### mean, median, sd, var
Basic statistics. Use `na.rm = TRUE` when values are missing.
ref: stats::sd
```r
mean(df$y, na.rm = TRUE)
median(df$y)
sd(df$y)
var(df$y)
weighted.mean(df$y, df$w)
```

### cor
Correlation matrix.
ref: stats::cor
```r
cor(df[, c("y", "x1", "x2")], use = "complete.obs")
```

### aggregate
Group statistics without extra packages.
ref: stats::aggregate
```r
aggregate(y ~ g, data = df, FUN = mean)
```

### data.table by group
Fast filter, compute and group in one line.
ref: data.table::data.table
keywords: DT collapse
```r
library(data.table)
dt <- as.data.table(df)
dt[year >= 2005, .(mean_y = mean(y), n = .N), by = g]
dt[, mean_x := mean(x1), by = g]     # add a column in place
```

### datasummary
Summary and balance tables for papers.
ref: modelsummary::datasummary
keywords: balance table latex
```r
library(modelsummary)
datasummary_skim(df |> select(y, x1, x2))
datasummary(y + x1 + x2 ~ Mean + SD + N, data = df)
datasummary_balance(~ treat, data = df |> select(y, x1, x2, treat))
```

## Hypothesis tests

### t.test
Compare means.
ref: stats::t.test
```r
t.test(y ~ treat, data = df)
t.test(df$y, mu = 0)
t.test(df$x1, df$x2, paired = TRUE)
```

### prop.test
Compare proportions.
ref: stats::prop.test
```r
prop.test(table(df$treat, df$d))
```

### chisq.test
Test independence in a table.
ref: stats::chisq.test
keywords: fisher
```r
chisq.test(table(df$cat, df$d))
fisher.test(table(df$treat, df$d))
```

### wilcox.test
Rank-based comparison of two groups.
ref: stats::wilcox.test
```r
wilcox.test(y ~ treat, data = df)
```

### var.test
Compare variances.
ref: stats::var.test
```r
var.test(y ~ treat, data = df)
```

### aov
Analysis of variance.
ref: stats::aov
keywords: anova tukey
```r
fit <- aov(y ~ factor(cat), data = df)
summary(fit)
TukeyHSD(fit)
```

### ks.test
Compare two distributions.
ref: stats::ks.test
```r
ks.test(df$y[df$treat == 1], df$y[df$treat == 0])
```

### shapiro.test
Test for normality (up to 5000 values).
ref: stats::shapiro.test
```r
shapiro.test(df$y)
```

### power.t.test
Sample size and power for a comparison of means.
ref: stats::power.t.test
keywords: mde
```r
power.t.test(delta = 0.2, sd = 1, power = 0.8)
power.t.test(n = 250, sd = 1, power = 0.8)   # detectable difference
```

## Regression

### lm
Ordinary least squares.
ref: stats::lm
keywords: ols linear
```r
m <- lm(y ~ x1 + x2 + factor(year), data = df)
summary(m)
lm(y ~ x1 * x2 + I(x1^2), data = df)          # interaction and square
lm(y ~ x1, data = df, weights = w, subset = year > 2005)
```

### feols
Fast OLS with fixed effects and clustered errors.
ref: fixest::feols
keywords: fixed effects cluster
```r
library(fixest)
m <- feols(y ~ x1 + x2 | id + year, data = df, cluster = ~id)
summary(m)
summary(m, cluster = ~ id + year)
```

### vcovHC
Robust standard errors for lm and glm.
ref: sandwich::vcovHC
keywords: heteroskedasticity HC1
```r
library(sandwich)
library(lmtest)
m <- lm(y ~ x1 + x2, data = df)
coeftest(m, vcov = vcovHC(m, type = "HC1"))
```

### vcovCL
Clustered standard errors for lm and glm.
ref: sandwich::vcovCL
```r
library(sandwich)
library(lmtest)
m <- lm(y ~ x1 + x2, data = df)
coeftest(m, vcov = vcovCL(m, cluster = ~id))
```

### glm
Generalized linear models: logit, probit, Poisson.
ref: stats::glm
keywords: logit probit logistic
```r
logit <- glm(b ~ x1 + x2, data = df, family = binomial("logit"))
probit <- glm(b ~ x1 + x2, data = df, family = binomial("probit"))
glm(count ~ x1, data = df, family = poisson())
exp(coef(logit))   # odds ratios
```

### feglm and fepois
Logit and Poisson with fixed effects.
ref: fixest::feglm
keywords: gravity ppml
```r
library(fixest)
fepois(count ~ x1 | id + year, data = df, cluster = ~id)
feglm(b ~ x1 | year, data = df, family = binomial())
```

### rq
Quantile regression.
ref: quantreg::rq
```r
library(quantreg)
rq(y ~ x1 + x2, tau = c(0.25, 0.5, 0.75), data = df)
```

### nls
Nonlinear least squares.
ref: stats::nls
```r
nls(y ~ a + b * x1 + c * x2, data = df, start = list(a = 0, b = 0, c = 0))
```

### polr
Ordered logit or probit.
ref: MASS::polr
```r
library(MASS)
polr(factor(ord) ~ x1 + x2, data = df, Hess = TRUE)
```

### multinom
Multinomial logit.
ref: nnet::multinom
```r
library(nnet)
multinom(factor(cat) ~ x1 + x2, data = df)
```

### glm.nb
Negative binomial regression.
ref: MASS::glm.nb
```r
library(MASS)
glm.nb(count ~ x1, data = df)
```

### coxph
Cox proportional hazards model.
ref: survival::coxph
keywords: duration survival
```r
library(survival)
coxph(Surv(duration, event) ~ x1 + x2, data = df)
plot(survfit(Surv(duration, event) ~ treat, data = df))
```

## Panel and causal inference

### plm
Panel models: within, random effects, first differences.
ref: plm::plm
keywords: fixed effects hausman
```r
library(plm)
fe <- plm(y ~ x1 + x2, data = df, index = c("id", "year"), model = "within")
re <- plm(y ~ x1 + x2, data = df, index = c("id", "year"), model = "random")
phtest(fe, re)
```

### feols with instruments
Two-stage least squares, with or without fixed effects.
ref: fixest::feols
keywords: iv 2sls
```r
library(fixest)
m <- feols(y ~ x1 + x2 | id + year | d ~ z + z2, data = df)
summary(m, stage = 1)
fitstat(m, ~ ivf + sargan)
```

### ivreg
Two-stage least squares with diagnostics.
ref: AER::ivreg
keywords: instrumental variables
```r
library(AER)
m <- ivreg(y ~ d + x1 | z + z2 + x1, data = df)
summary(m, diagnostics = TRUE)
```

### i() for event studies
Interact time with treatment around a reference period.
ref: fixest::i
keywords: did leads lags
```r
library(fixest)
m <- feols(y ~ i(year, treat, ref = 2005) | id + year, data = df, cluster = ~id)
iplot(m)
```

### sunab
Sun and Abraham estimator for staggered adoption.
ref: fixest::sunab
```r
library(fixest)
d2 <- df |> mutate(cohort = if_else(first_treat == 0, 10000, first_treat))
m <- feols(y ~ sunab(cohort, year) | id + year, data = d2, cluster = ~id)
iplot(m)
```

### att_gt
Callaway and Sant'Anna group-time effects.
ref: did::att_gt
keywords: staggered difference in differences
```r
library(did)
out <- att_gt(yname = "y", tname = "year", idname = "id", gname = "first_treat",
              data = as.data.frame(df), control_group = "notyettreated")
ggdid(aggte(out, type = "dynamic"))
```

### rdrobust
Regression discontinuity estimates.
ref: rdrobust::rdrobust
keywords: rdd cutoff
```r
library(rdrobust)
summary(rdrobust(y = df$y, x = df$score, c = 0))
rdplot(y = df$y, x = df$score, c = 0)
```

### matchit
Matching before estimating effects.
ref: MatchIt::matchit
keywords: propensity score
```r
library(MatchIt)
m <- matchit(d ~ x1 + x2, data = df, method = "nearest")
summary(m)
matched <- match_data(m)
lm(y ~ d + x1 + x2, data = matched, weights = weights)
```

## After estimation

### coef, confint, vcov
Pull numbers out of a model.
ref: stats::coef
```r
m <- lm(y ~ x1 + x2, data = df)
coef(m)
confint(m)
vcov(m)
```

### tidy and glance
Model results as data frames.
ref: broom::reexports
keywords: broom
```r
library(broom)
m <- lm(y ~ x1, data = df)
tidy(m, conf.int = TRUE)
glance(m)
```

### predict, fitted, resid
Predictions and residuals.
ref: stats::predict.lm
```r
m <- lm(y ~ x1 + x2, data = df)
df$yhat <- predict(m)
df$e <- resid(m)
predict(m, newdata = data.frame(x1 = 0, x2 = 1), interval = "confidence")
```

### linearHypothesis
Joint and linear restriction tests.
ref: car::linearHypothesis
keywords: f test wald
```r
library(car)
m <- lm(y ~ x1 + x2 + x3, data = df)
linearHypothesis(m, c("x1 = 0", "x2 = 0"))
linearHypothesis(m, "x1 = x2")
```

### wald
Joint test of coefficients in a fixest model.
ref: fixest::wald
```r
library(fixest)
m <- feols(y ~ x1 + x2 + x3, data = df)
wald(m, "x2|x3")
```

### anova
Compare nested models.
ref: stats::anova.lm
```r
small <- lm(y ~ x1, data = df)
full <- lm(y ~ x1 + x2 + x3, data = df)
anova(small, full)
```

### vif
Check collinearity.
ref: car::vif
```r
library(car)
vif(lm(y ~ x1 + x2 + x3, data = df))
```

### bptest
Test for heteroskedasticity.
ref: lmtest::bptest
```r
library(lmtest)
bptest(lm(y ~ x1 + x2, data = df))
```

### AIC and BIC
Information criteria for model choice.
ref: stats::AIC
```r
m <- lm(y ~ x1, data = df)
AIC(m)
BIC(m)
```

### avg_slopes
Average marginal effects for almost any model.
ref: marginaleffects::slopes
keywords: margins
```r
library(marginaleffects)
m <- glm(b ~ x1 + x2, data = df, family = binomial())
avg_slopes(m)
avg_predictions(m, by = "x2") |> head()
```

### plot_predictions
Plot predicted values across a variable.
ref: marginaleffects::plot_predictions
```r
library(marginaleffects)
m <- lm(y ~ x1 * d, data = df)
plot_predictions(m, condition = c("x1", "d"))
```

## Tables and export

### etable
Regression table for fixest models, on screen or as LaTeX.
ref: fixest::etable
keywords: latex
```r
library(fixest)
m1 <- feols(y ~ x1 | year, data = df)
m2 <- feols(y ~ x1 + x2 | year, data = df)
etable(m1, m2)
etable(m1, m2, tex = TRUE, file = "table.tex", replace = TRUE)
```

### modelsummary
Regression tables for most model types.
ref: modelsummary::modelsummary
keywords: latex word
```r
library(modelsummary)
models <- list("(1)" = lm(y ~ x1, df), "(2)" = lm(y ~ x1 + x2, df))
modelsummary(models, stars = TRUE, vcov = "HC1", gof_omit = "AIC|BIC")
modelsummary(models, output = "table.md")
```

### writeLines
Write your own text or LaTeX lines to a file.
ref: base::writeLines
```r
writeLines(sprintf("\\newcommand{\\meany}{%.2f}", mean(df$y)), "number.tex")
```

### format and round
Control how numbers print.
ref: base::Round
```r
round(3.14159, 2)
signif(123456, 3)
format(1234567.891, big.mark = ",", nsmall = 1)
```

## Graphs

### ggplot
Start a plot, then add layers with +.
ref: ggplot2::ggplot
```r
ggplot(df, aes(x = x1, y = y, colour = factor(d))) +
  geom_point(alpha = 0.3)
```

### geom_histogram
Histogram.
ref: ggplot2::geom_histogram
```r
ggplot(df, aes(y)) + geom_histogram(bins = 30)
```

### geom_density
Smooth density.
ref: ggplot2::geom_density
```r
ggplot(df, aes(y, fill = factor(treat))) + geom_density(alpha = 0.4)
```

### geom_point and geom_smooth
Scatter plot with a fitted line.
ref: ggplot2::geom_smooth
```r
ggplot(df, aes(x1, y)) + geom_point(alpha = 0.2) + geom_smooth(method = "lm")
```

### geom_line
Line plot, for example of group means over time.
ref: ggplot2::geom_path
```r
df |>
  summarise(y = mean(y), .by = c(year, treat)) |>
  ggplot(aes(year, y, colour = factor(treat))) + geom_line()
```

### geom_col and geom_bar
Bar charts of values or counts.
ref: ggplot2::geom_bar
```r
ggplot(df, aes(factor(cat))) + geom_bar()
df |> summarise(y = mean(y), .by = cat) |> ggplot(aes(factor(cat), y)) + geom_col()
```

### geom_boxplot
Box plot.
ref: ggplot2::geom_boxplot
```r
ggplot(df, aes(factor(cat), y)) + geom_boxplot()
```

### geom_pointrange
Coefficients with confidence intervals.
ref: ggplot2::geom_linerange
keywords: coefficient plot errorbar
```r
library(broom)
tidy(lm(y ~ x1 + x2 + x3, df), conf.int = TRUE) |>
  filter(term != "(Intercept)") |>
  ggplot(aes(estimate, term, xmin = conf.low, xmax = conf.high)) +
  geom_pointrange() + geom_vline(xintercept = 0, linetype = 2)
```

### facet_wrap
One panel per group.
ref: ggplot2::facet_wrap
```r
ggplot(df, aes(y)) + geom_histogram(bins = 30) + facet_wrap(~cat)
```

### labs and theme
Titles, labels and appearance.
ref: ggplot2::labs
```r
ggplot(df, aes(x1, y)) + geom_point() +
  labs(title = "Title", x = "x", y = "y") +
  theme_minimal(base_size = 12) + theme(legend.position = "bottom")
```

### ggsave
Save a plot to a file.
ref: ggplot2::ggsave
```r
p <- ggplot(df, aes(y)) + geom_histogram(bins = 30)
ggsave("hist.pdf", p, width = 6, height = 4)
```

## Time series

### ts
Create a time series object.
ref: stats::ts
```r
series <- read_csv("ts.csv", show_col_types = FALSE)
y <- ts(series$y, start = c(2000, 1), frequency = 12)
plot(y)
```

### acf and pacf
Autocorrelations.
ref: stats::acf
```r
series <- read_csv("ts.csv", show_col_types = FALSE)
acf(series$y)
pacf(series$y)
```

### adf.test
Augmented Dickey-Fuller unit root test.
ref: tseries::adf.test
keywords: stationarity
```r
library(tseries)
series <- read_csv("ts.csv", show_col_types = FALSE)
adf.test(series$y)
```

### arima
Fit ARIMA models and forecast.
ref: stats::arima
```r
series <- read_csv("ts.csv", show_col_types = FALSE)
m <- arima(series$y, order = c(1, 0, 1))
predict(m, n.ahead = 12)
```

### VAR
Vector autoregression.
ref: vars::VAR
keywords: impulse response granger
```r
library(vars)
series <- read_csv("ts.csv", show_col_types = FALSE)
m <- VAR(series[, c("y", "x", "z")], p = 2)
causality(m, cause = "x")
plot(irf(m, impulse = "x", response = "y", boot = FALSE))
```

### NeweyWest
Standard errors robust to autocorrelation.
ref: sandwich::NeweyWest
keywords: hac
```r
library(sandwich)
library(lmtest)
series <- read_csv("ts.csv", show_col_types = FALSE)
m <- lm(y ~ x, data = series)
coeftest(m, vcov = NeweyWest(m, lag = 4, prewhite = FALSE))
```

## Programming

### function
Write your own function.
ref: base::function
```r
summarise_var <- function(x, digits = 2) {
  round(c(mean = mean(x, na.rm = TRUE), sd = sd(x, na.rm = TRUE)), digits)
}
summarise_var(df$y)
```

### for
Loop over values.
ref: base::Control
keywords: while loop
```r
for (v in c("x1", "x2", "x3")) {
  print(mean(df[[v]]))
}
```

### if and else
Choose what to run.
ref: base::Control
```r
if (mean(df$y) > 0) {
  message("positive")
} else {
  message("not positive")
}
```

### lapply and sapply
Apply a function to each item.
ref: base::lapply
```r
sapply(df[, c("x1", "x2")], mean)
models <- lapply(c("x1", "x2"), \(v) lm(reformulate(v, "y"), data = df))
vapply(models, \(m) coef(m)[[2]], numeric(1))
```

### map_dfr alternative: map then list_rbind
Run something per group and collect a table.
ref: purrr::list_rbind
keywords: split loop by group
```r
split(df, df$year) |>
  map(\(part) tibble(slope = coef(lm(y ~ x1, part))[[2]])) |>
  list_rbind(names_to = "year")
```

### tryCatch
Handle errors without stopping.
ref: base::conditions
```r
tryCatch(log("a"), error = function(e) message("failed: ", conditionMessage(e)))
```

### replicate
Repeat a random experiment, for simulations.
ref: base::lapply
keywords: monte carlo
```r
set.seed(12345)
b <- replicate(200, {
  x <- rnorm(100)
  y <- 1 + 2 * x + rnorm(100)
  coef(lm(y ~ x))[[2]]
})
summary(b)
```

### sample
Random draws with or without replacement.
ref: base::sample
keywords: bootstrap
```r
set.seed(12345)
boot <- replicate(200, mean(sample(df$y, replace = TRUE)))
sd(boot)
```

### rnorm and runiform
Draw from common distributions.
ref: stats::Normal
keywords: random simulate runif rbinom rpois
```r
rnorm(5, mean = 0, sd = 1)
runif(5)
rbinom(5, size = 1, prob = 0.5)
rpois(5, lambda = 2)
```

### seq and rep
Build regular sequences.
ref: base::seq
```r
seq(0, 1, by = 0.25)
seq_len(5)
rep(c("a", "b"), times = 3)
```

### source
Run another script.
ref: base::source
run: no
```r
source("code/01_clean.R")
```

### system.time
Time how long code takes.
ref: base::system.time
```r
system.time(lm(y ~ x1, data = df))
```
