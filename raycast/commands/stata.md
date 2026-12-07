# Stata

## Help and setup

### help
Open the manual page for a command.
run: no
```stata
help regress
help merge
```

### search
Search help files and user-written packages by keyword.
run: no
```stata
search synthetic control
```

### ssc install
Install a community package from the SSC archive.
ref: ssc
run: no
```stata
ssc install reghdfe, replace
ssc describe estout
ssc hot                      // most downloaded packages
```

### net install
Install a package from a web address, such as an author's GitHub page.
ref: net
run: no
```stata
net install rdrobust, from("https://raw.githubusercontent.com/rdpackages/rdrobust/master/stata") replace
```

### which
Show whether a command is installed, where it lives and its version.
```stata
which regress
```

### ado update
Check installed community packages for newer versions.
ref: ado update
run: no
```stata
ado update           // list what is outdated
ado update, update   // update it
```

### cd
Show or change the working folder.
run: no
```stata
pwd
cd "path/to/project"
```

### dir
List files in the working folder.
```stata
dir *.dta
```

### mkdir
Create a folder. `capture` ignores the error if it already exists.
```stata
capture mkdir "output"
```

### clear all
Remove data, matrices, programs and stored results from memory.
ref: clear
```stata
clear all
set more off
```

### set seed
Fix the random number sequence so results can be reproduced.
```stata
set seed 12345
```

### version
Run code as an older Stata version would, so old scripts keep working.
```stata
version 17
```

### log
Save everything printed to a file.
```stata
log using "session.log", replace text
summarize
log close
```

## Load and save

### use
Open a Stata dataset.
alias: u
```stata
use "data.dta", clear
use id year y using "data.dta", clear   // only some variables
```

### save
Save the data in memory as a Stata dataset.
alias: sa
```stata
save "clean.dta", replace
```

### import delimited
Read a CSV or other delimited text file.
```stata
import delimited "data.csv", clear varnames(1) case(preserve)
```
note: Names are lowercased unless you add case(preserve).

### export delimited
Write the data to a CSV file.
```stata
export delimited using "out.csv", replace
```

### import excel
Read an Excel sheet.
```stata
import excel "data.xlsx", sheet("Sheet1") firstrow clear
```

### export excel
Write the data to an Excel file.
```stata
export excel using "out.xlsx", firstrow(variables) replace
```

### sysuse
Load an example dataset that ships with Stata.
```stata
sysuse auto, clear
```

### webuse
Load an example dataset from Stata's website.
run: no
```stata
webuse nlswork, clear
```

### input
Type a small dataset by hand.
alias: inp
```stata
clear
input id str10 name score
1 "Ana" 90
2 "Bo" 85
end
```

### compress
Store variables in the smallest type that loses nothing.
```stata
compress
```

### tempfile
Create a temporary file that is deleted when the do-file ends.
ref: macro
```stata
tempfile means
preserve
collapse (mean) y, by(g)
save `means'
restore
merge m:1 g using `means', nogen update replace
```

### preserve
Keep a copy of the data, change it, then go back.
```stata
preserve
keep if year == 2005
summarize y
restore
```

## Look at data

### display
Print a value, a calculation or text.
alias: di
```stata
display 2 + 2
display "Observations: " _N
summarize y
display %9.3f r(mean)
```

### describe
List variables, types and labels.
alias: des, d
```stata
describe
describe, short
```

### codebook
Detailed report on each variable, including missing values.
```stata
codebook y d
codebook, compact
```

### browse
Open the data editor, read only.
ref: edit
run: no
```stata
browse
browse id year y if missing(y)
```

### list
Print observations.
alias: li, l
```stata
list id year y in 1/10
list id y if y > 3, noobs
```

### count
Count observations that meet a condition.
alias: cou
```stata
count
count if missing(y)
```

### summarize
Mean, standard deviation, minimum and maximum.
alias: sum, su
```stata
summarize y x1 x2
summarize y, detail          // percentiles, skewness, kurtosis
sum y, d                     // the same, shortened
display r(mean)
```

### inspect
Quick picture of a numeric variable: signs, integers, missing.
```stata
inspect y
```

### misstable
Report missing values across variables.
```stata
misstable summarize
misstable patterns
```

### duplicates
Find, list or drop repeated observations.
```stata
duplicates report id year
duplicates list id year
duplicates drop id year, force
```

### isid
Stop with an error unless the variables uniquely identify rows.
```stata
isid id year
```

### distinct values with levelsof
Collect the distinct values of a variable into a macro.
ref: levelsof
```stata
levelsof year, local(years)
display "`years'"
```

### lookfor
Search variable names and labels for a word.
```stata
lookfor treat date
```

### assert
Stop with an error if a condition is not true for every row.
alias: as
```stata
assert year >= 2001 & year <= 2010
```

## Create and change variables

### generate
Create a new variable.
alias: gen, g
keywords: gen new
```stata
generate ly = ln(y) if y > 0
generate x1sq = x1^2
generate byte high = (y > 1) if !missing(y)
```
note: Missing values count as very large, so guard comparisons with !missing().

### replace
Change values of an existing variable.
```stata
replace x1 = . if x1 > 3
replace d = 0 if missing(d)
```

### egen
Create variables with summary functions, often within groups.
```stata
egen mean_y = mean(y), by(g)
egen sd_y = sd(y), by(g)
egen z_y = std(y)
egen group_id = group(g year)
egen total = rowtotal(x1 x2 x3)
```

### by and bysort
Run a command separately for each group.
alias: bys
ref: by
keywords: lag lead running first last
```stata
bysort id (year): generate lag_y = y[_n-1]
bysort id (year): generate first = _n == 1
bysort id: generate n_obs = _N
bysort id (year): generate running = sum(y)
```

### rename
Rename variables.
alias: ren
```stata
rename x1 income
rename (x2 x3) (age educ)
rename *, lower
```

### drop and keep
Remove variables or observations.
ref: drop
```stata
drop x3
drop if year < 2003
keep if inlist(g, 1, 2, 3)
```

### label
Add labels to variables and to coded values.
alias: lab, la
```stata
label variable y "Outcome"
label define yesno 0 "No" 1 "Yes"
label values d yesno
```

### recode
Map old values to new ones.
```stata
recode cat (1 2 = 1 "Low") (3 = 2 "High"), generate(cat2)
```

### cut points with xtile
Split a variable into quantile groups.
ref: pctile
keywords: quartile decile bins
```stata
xtile quartile = x1, nquantiles(4)
pctile p = x1, nquantiles(10)
```

### egen cut
Bin a variable at chosen cut points.
ref: egen
```stata
egen bin = cut(x1), at(-10, -1, 0, 1, 10) label
```

### encode
Turn a text variable into labeled numbers.
alias: en
keywords: string factor categorical
```stata
encode name, generate(name_id)
```

### decode
Turn labeled numbers back into text.
alias: dec
```stata
encode name, generate(name_id)
decode name_id, generate(name_text)
```

### destring
Convert numbers stored as text into numeric variables.
```stata
destring value_str, replace ignore("$,")
```

### tostring
Convert numbers into text.
```stata
tostring id, generate(id_text)
```

### order
Move variables to a new position.
```stata
order id year y d
order x3, after(x1)
```

### sort and gsort
Sort observations. `gsort` also sorts in descending order.
alias: so
ref: gsort
```stata
sort id year
gsort g -y
```

### format
Change how values are displayed without changing them.
alias: form
```stata
format y x1 %9.2f
```

### winsor2
Winsorize or trim extreme values (community package).
ref: https://ideas.repec.org/c/boc/bocode/s457418.html
keywords: outliers
```stata
* ssc install winsor2
winsor2 y x1, cuts(1 99) suffix(_w)
```

### dummy variables with i.
Use factor notation instead of creating dummies by hand.
ref: fvvarlist
keywords: indicator interaction fixed effects
```stata
regress y i.cat            // indicators for each category
regress y i.cat##c.x1      // main effects and interaction
tabulate cat, generate(cat_)   // if you do need the variables
```

## Strings and dates

### substr
Take part of a text value.
ref: string functions
keywords: text left right
```stata
generate first3 = substr(name, 1, 3)
```

### string cleaning
Trim spaces and change case.
ref: string functions
keywords: strtrim upper lower proper itrim
```stata
generate clean = strtrim(stritrim(name))
generate upper = strupper(clean)
generate proper = strproper(clean)
```

### strpos
Find where a piece of text appears. 0 means not found.
ref: string functions
keywords: contains search
```stata
count if strpos(name, "Lee") > 0
```

### subinstr
Replace text inside a string.
ref: string functions
```stata
generate nodash = subinstr(date_str, "-", "", .)
```

### split
Break a string into several variables.
```stata
split date_str, parse("-") generate(part) destring
```

### regexm
Match and extract text with regular expressions.
ref: string functions
keywords: pattern extract
```stata
generate yr = regexs(1) if regexm(date_str, "^([0-9]{4})")
```

### concatenate
Join text values with `+`, or numbers and text with `egen concat`.
ref: egen
keywords: combine paste
```stata
generate key = name + "_" + string(year)
egen key2 = concat(id year), punct("-")
```

### date
Convert text into a Stata date.
ref: datetime
keywords: daily mdy ymd
```stata
generate day = date(date_str, "YMD")
format day %td
```

### date parts
Pull year, month or day out of a date.
ref: datetime
keywords: month quarter week
```stata
generate day = date(date_str, "YMD")
generate yr = year(day)
generate mo = month(day)
generate qtr = qofd(day)
format qtr %tq
generate ym = mofd(day)
format ym %tm
```

## Combine and reshape

### merge
Add variables from another dataset by matching on keys.
alias: mer
keywords: join
```stata
merge m:1 g using "groups.dta"
tabulate _merge
keep if _merge != 2
drop _merge
```
note: Use 1:1, m:1 or 1:m. Avoid m:m, which almost never does what you want.

### append
Stack another dataset under this one.
alias: ap
keywords: union rbind concatenate
```stata
append using "more.dta", generate(source)
```

### joinby
Form all pairs within groups of two datasets.
```stata
keep in 1/50
joinby g using "groups.dta"
```

### frames
Hold several datasets in memory and look up values between them.
ref: frames intro
```stata
frame create groups
frame groups: use "groups.dta"
frlink m:1 g, frame(groups)
frget size, from(groups)
```

### reshape long
Turn columns such as inc2001, inc2002 into rows.
ref: reshape
keywords: wide melt pivot
```stata
use "wide.dta", clear
reshape long inc, i(id) j(year)
```

### reshape wide
Turn rows into columns.
ref: reshape
keywords: long pivot
```stata
keep id year y
reshape wide y, i(id) j(year)
```

### collapse
Replace the data with group summaries.
keywords: aggregate group by
```stata
collapse (mean) y x1 (sd) sd_y=y (count) n=y, by(g year)
```
note: This replaces the data in memory. Use preserve first if you need it back.

### contract
Replace the data with frequencies of each combination.
```stata
contract cat d, freq(n)
```

### fillin
Add rows so every combination of variables exists.
keywords: balance panel
```stata
fillin id year
```

### expand
Duplicate observations.
```stata
expand 2 if treat == 1, generate(copy)
```

### cross
Form every pair of observations from two datasets.
```stata
keep id
keep in 1/5
cross using "groups.dta"
```

## Summarize and tabulate

### tabulate
Frequency tables for one or two variables.
alias: tab, ta
ref: tabulate twoway
```stata
tabulate cat
tabulate cat d, row column chi2
tabulate cat, missing sort
```

### tab1
One-way tables for several variables at once.
ref: tabulate oneway
```stata
tab1 cat d b
```

### tabstat
Compact table of chosen statistics, by group.
```stata
tabstat y x1 x2, statistics(mean sd p50 n) columns(statistics)
tabstat y, by(treat) statistics(mean sd n)
```

### table
Flexible tables of statistics (syntax for Stata 17 and later).
ref: table intro
```stata
table (cat) (d), statistic(mean y) statistic(frequency)
```

### correlate
Correlation or covariance matrix.
alias: corr, cor
```stata
correlate y x1 x2 x3
correlate y x1, covariance
```

### pwcorr
Pairwise correlations with significance levels.
ref: correlate
```stata
pwcorr y x1 x2, sig star(0.05)
```

### centile
Percentiles with confidence intervals.
```stata
centile y, centile(10 50 90)
```

### ameans
Arithmetic, geometric and harmonic means.
```stata
ameans w
```

### mean and proportion
Estimate means or shares with standard errors.
ref: mean
```stata
mean y, over(treat)
proportion cat
```

## Hypothesis tests

### ttest
Test whether means differ.
```stata
ttest y, by(treat) unequal
ttest y == 0
ttest x1 == x2          // paired
```

### prtest
Test proportions.
```stata
prtest d, by(treat)
```

### sdtest
Test whether variances differ.
```stata
sdtest y, by(treat)
```

### ranksum
Wilcoxon rank-sum (Mann-Whitney) test.
```stata
ranksum y, by(treat)
```

### signrank
Wilcoxon signed-rank test for paired data.
```stata
signrank x1 = x2
```

### tabulate chi2
Chi-squared and exact tests of independence.
ref: tabulate twoway
keywords: fisher contingency
```stata
tabulate cat d, chi2 exact
```

### oneway
One-way analysis of variance.
```stata
oneway y cat, tabulate
```

### anova
Analysis of variance and covariance.
```stata
anova y cat##d c.x1
```

### ksmirnov
Test whether two distributions are the same.
```stata
ksmirnov y, by(treat)
```

### swilk
Test for normality.
```stata
swilk y
```

### power
Sample size and power calculations.
ref: power intro
keywords: sample size mde
```stata
power twomeans 0 0.2, sd(1) power(0.8)
power twomeans 0, sd(1) n(500) power(0.8)   // minimum detectable effect
```

## Regression

### regress
Ordinary least squares.
alias: reg
keywords: ols linear
```stata
regress y x1 x2
regress y x1 x2, vce(robust)
regress y x1 x2, vce(cluster id)
reg y x1 x2, vce(r)          // short for vce(robust)
reg y x1 x2, vce(cl id)      // short for vce(cluster id)
regress y x1 x2 [aweight = w], beta
```

### areg
Linear regression absorbing one set of fixed effects.
```stata
areg y x1 x2, absorb(id) vce(cluster id)
```

### reghdfe
Regression with many fixed effects and multiway clustering (community package).
ref: http://scorreia.com/help/reghdfe.html
keywords: fixed effects high dimensional
```stata
* ssc install reghdfe
* ssc install ftools
reghdfe y x1 x2, absorb(id year) vce(cluster id)
reghdfe y x1, absorb(id year) vce(cluster id year)
```

### cnsreg
Linear regression with restrictions on coefficients.
```stata
constraint 1 x1 = x2
cnsreg y x1 x2 x3, constraints(1)
```

### qreg
Quantile (median) regression.
```stata
qreg y x1 x2
sqreg y x1 x2, quantiles(25 50 75) reps(50)
```

### rreg
Regression that downweights outliers.
```stata
rreg y x1 x2
```

### nl
Nonlinear least squares.
```stata
nl (y = {a} + {b}*x1 + {c}*x2)
```

### newey
OLS with Newey-West standard errors for autocorrelated data.
```stata
use "ts.dta", clear
generate month = mofd(date)
tsset month, monthly
newey y x, lag(4)
```

### sureg
Seemingly unrelated regressions estimated jointly.
```stata
sureg (y x1 x2) (b x1 x3)
```

### bootstrap
Bootstrap standard errors for almost any command.
```stata
bootstrap _b, reps(100) cluster(id): regress y x1 x2
bootstrap ratio=(_b[x1]/_b[x2]), reps(100): regress y x1 x2
```

### permute
Randomization inference by shuffling a variable.
```stata
permute treat diff=(r(mu_2)-r(mu_1)), reps(200): ttest y, by(treat)
```

### stepwise
Add or remove regressors by significance.
```stata
stepwise, pr(0.1): regress y x1 x2 x3 z
```
note: Reported standard errors ignore the selection step.

## Panel data

### xtset
Declare the panel and time variables.
```stata
xtset id year
```

### xtdescribe
Show the pattern of the panel: gaps and balance.
```stata
xtset id year
xtdescribe
```

### xtsum
Split variation into between and within parts.
```stata
xtset id year
xtsum y x1
```

### xtreg
Fixed effects, random effects and between estimators.
```stata
xtset id year
xtreg y x1 x2, fe vce(cluster id)
xtreg y x1 x2 i.year, re vce(cluster id)
```

### hausman
Compare fixed and random effects.
```stata
xtset id year
xtreg y x1 x2, fe
estimates store fe
xtreg y x1 x2, re
estimates store re
hausman fe re, sigmamore
```

### lag and lead operators
Use `L.`, `F.` and `D.` after declaring the panel.
ref: tsvarlist
keywords: difference previous
```stata
xtset id year
regress y L.y x1 L(0/2).x2
generate dy = D.y
generate next = F.y
```

### xtabond
Dynamic panel estimation (Arellano-Bond).
```stata
xtset id year
xtabond y x1 x2, lags(1) vce(robust)
```

### xtlogit
Panel logit with fixed or random effects.
```stata
xtset id year
xtlogit b x1 x2, fe
```

### xtpoisson
Panel Poisson with fixed effects.
```stata
xtset id year
xtpoisson count x1, fe vce(robust)
```

### tsfill
Add rows for missing time periods.
```stata
xtset id year
tsfill, full
```

## Causal inference

### ivregress
Two-stage least squares, LIML or GMM.
keywords: instrumental variables iv 2sls
```stata
ivregress 2sls y x1 x2 (d = z z2), vce(robust) first
estat firststage
estat overid
estat endogenous
```

### ivreg2
IV with extended diagnostics (community package).
ref: https://ideas.repec.org/c/boc/bocode/s425401.html
keywords: weak instruments
```stata
* ssc install ivreg2
* ssc install ranktest
ivreg2 y x1 x2 (d = z z2), robust first
```

### ivreghdfe
IV with many fixed effects (community package).
ref: https://github.com/sergiocorreia/ivreghdfe
```stata
* ssc install ivreghdfe
ivreghdfe y x1 x2 (d = z), absorb(id year) cluster(id)
```

### didregress
Difference-in-differences for repeated cross-sections.
ref: https://www.stata.com/manuals/causaldidregress.pdf
keywords: did parallel trends
```stata
generate treated = treat * post
didregress (y x1) (treated), group(id) time(year)
estat ptrends
estat trendplots
```

### xtdidregress
Difference-in-differences for panel data.
ref: https://www.stata.com/manuals/causaldidregress.pdf
```stata
xtset id year
generate treated = treat * post
xtdidregress (y x1) (treated), group(id) time(year)
```

### csdid
Callaway and Sant'Anna estimator for staggered adoption (community package).
ref: https://ideas.repec.org/c/boc/bocode/s458976.html
keywords: did event study staggered
```stata
* ssc install csdid
* ssc install drdid
csdid y, ivar(id) time(year) gvar(first_treat) notyet
estat simple
estat event
```

### rdrobust
Regression discontinuity estimates (community package).
ref: https://rdpackages.github.io/rdrobust/
keywords: rdd cutoff bandwidth
```stata
* net install rdrobust, from("https://raw.githubusercontent.com/rdpackages/rdrobust/master/stata") replace
rdrobust y score, c(0)
rdrobust y score, c(0) fuzzy(d_rd)
rdplot y score, c(0)
```

### teffects
Treatment effects by regression adjustment, weighting or matching.
ref: teffects intro
keywords: ate att propensity ipw aipw
```stata
teffects ra (y x1 x2) (d)
teffects ipw (y) (d x1 x2)
teffects aipw (y x1 x2) (d x1 x2)
teffects psmatch (y) (d x1 x2), atet
```

### psmatch2
Propensity score matching (community package).
ref: https://ideas.repec.org/c/boc/bocode/s432001.html
```stata
* ssc install psmatch2
psmatch2 d x1 x2, outcome(y) neighbor(1)
pstest x1 x2
```

### etregress
Linear model with an endogenous binary treatment.
```stata
etregress y x1 x2, treat(d = x1 z z2)
```

### heckman
Correct for sample selection.
keywords: selection two step
```stata
heckman y_sel x1 x2, select(selected = x1 x2 z) twostep
```

## Limited outcomes

### logit
Logistic regression for a 0/1 outcome.
alias: logi
```stata
logit b x1 x2, vce(robust)
margins, dydx(*)
```

### logistic
Logistic regression reported as odds ratios.
```stata
logistic b x1 x2
```

### probit
Probit regression for a 0/1 outcome.
alias: prob
```stata
probit b x1 x2, vce(robust)
margins, dydx(*)
```

### ologit
Ordered logit.
alias: olog
keywords: ordered probit oprobit
```stata
ologit ord x1 x2
oprobit ord x1 x2
```

### mlogit
Multinomial logit for unordered categories.
```stata
mlogit cat x1 x2, baseoutcome(1) rrr
```

### poisson
Poisson regression for counts or nonnegative outcomes.
```stata
poisson count x1 x2, vce(robust)
```

### ppmlhdfe
Poisson pseudo-likelihood with fixed effects, common in gravity models (community package).
ref: https://github.com/sergiocorreia/ppmlhdfe
keywords: gravity trade
```stata
* ssc install ppmlhdfe
ppmlhdfe count x1 x2, absorb(id year) vce(cluster id)
```

### nbreg
Negative binomial regression for overdispersed counts.
```stata
nbreg count x1 x2
```

### tobit
Regression with a censored outcome.
alias: tob
```stata
tobit y_cens x1 x2, ll(0)
```

### stset and stcox
Declare survival data and fit a Cox model.
ref: stcox
keywords: duration hazard kaplan meier
```stata
stset duration, failure(event)
stcox x1 x2
sts graph, by(treat)
```

## After estimation

### predict
Fitted values, residuals and other predictions.
```stata
regress y x1 x2
predict yhat, xb
predict e, residuals
```

### test
Wald tests of restrictions on coefficients.
alias: te
keywords: f test joint
```stata
regress y x1 x2 x3
test x1 x2
test x1 = x2
```

### testparm
Joint test for a group of variables, such as all year dummies.
ref: test
```stata
regress y x1 i.year
testparm i.year
```

### lincom
Estimate a linear combination of coefficients.
```stata
regress y x1 x2
lincom x1 + 2*x2
```

### nlcom
Nonlinear combinations with delta-method standard errors.
```stata
regress y x1 x2
nlcom ratio: _b[x1] / _b[x2]
```

### margins
Marginal effects and predicted values.
keywords: average partial effects
```stata
regress y i.d##c.x1
margins d, at(x1 = (-1 0 1))
margins, dydx(x1) at(d = (0 1))
```

### marginsplot
Plot the results of the last `margins`.
```stata
regress y i.d##c.x1
margins d, at(x1 = (-2(1)2))
marginsplot
```

### estat vif
Check collinearity after regression.
ref: regress postestimation
keywords: multicollinearity
```stata
regress y x1 x2 x3
estat vif
```

### estat hettest
Test for heteroskedasticity.
ref: regress postestimation
keywords: breusch pagan white
```stata
regress y x1 x2
estat hettest
estat imtest, white
```

### estat ic
Akaike and Bayesian information criteria.
```stata
regress y x1 x2
estat ic
```

### estimates store
Save results under a name to compare or tabulate later.
alias: est sto
ref: estimates store
```stata
regress y x1
estimates store m1
regress y x1 x2
estimates store m2
estimates table m1 m2, se stats(N r2)
```

### ereturn list
See what the last estimation saved.
ref: ereturn
keywords: stored results return list
```stata
regress y x1
ereturn list
display _b[x1] " " _se[x1] " " e(N)
summarize y
return list
```

### lrtest
Likelihood ratio test between nested models.
```stata
logit b x1 x2
estimates store full
logit b x1
estimates store small
lrtest full small
```

### suest
Compare coefficients across separate models.
```stata
regress y x1 if treat == 1
estimates store a
regress y x1 if treat == 0
estimates store c
suest a c, vce(cluster id)
test [a_mean]x1 = [c_mean]x1
```

### boottest
Wild cluster bootstrap for few clusters (community package).
ref: https://github.com/droodman/boottest
```stata
* ssc install boottest
regress y x1 x2, vce(cluster g)
boottest x1, reps(999) nograph
```
note: The newest release may need a newer version of Stata than yours.

## Tables and export

### esttab
Publication tables from stored estimates (community package estout).
ref: https://github.com/benjann/estout
keywords: latex regression table
```stata
* ssc install estout
eststo clear
eststo: regress y x1, vce(robust)
eststo: regress y x1 x2, vce(robust)
esttab using "table.tex", replace se booktabs label star(* 0.10 ** 0.05 *** 0.01)
```

### estpost
Post summary statistics so `esttab` can export them.
ref: https://github.com/benjann/estout
keywords: summary statistics latex
```stata
* ssc install estout
estpost summarize y x1 x2
esttab using "summary.tex", replace cells("mean sd min max count") nomtitle nonumber booktabs
```

### outreg2
Quick regression tables to Word, Excel or TeX (community package).
ref: https://ideas.repec.org/c/boc/bocode/s456416.html
```stata
* ssc install outreg2
regress y x1 x2
outreg2 using "results.tex", replace tex
```

### etable
Built-in table of estimates (Stata 17 and later).
```stata
regress y x1
estimates store m1
regress y x1 x2
estimates store m2
etable, estimates(m1 m2) mstat(N) mstat(r2) export("etable.docx", replace)
```

### putexcel
Write single values or matrices into an Excel file.
```stata
putexcel set "summary.xlsx", replace
summarize y
putexcel A1 = ("Mean") B1 = (r(mean))
```

### putdocx
Build a Word document from Stata.
ref: putdocx intro
```stata
putdocx begin
putdocx paragraph
putdocx text ("Results")
putdocx save "report.docx", replace
```

### file write
Write your own text or LaTeX lines to a file.
ref: file
```stata
summarize y
file open f using "number.tex", write replace
file write f "\newcommand{\meany}{" %5.2f (r(mean)) "}"
file close f
```

## Graphs

### histogram
Histogram of a variable.
alias: hist
```stata
histogram y, bin(30) frequency
histogram y, normal
```

### kdensity
Smooth density plot.
```stata
twoway (kdensity y if treat == 1) (kdensity y if treat == 0), legend(order(1 "Treated" 2 "Control"))
```

### scatter
Scatter plot, with an optional fitted line.
alias: sc, tw (twoway)
ref: twoway scatter
```stata
twoway (scatter y x1) (lfit y x1)
```

### line
Line plot, for example of yearly means.
ref: twoway line
keywords: time series trend
```stata
collapse (mean) y, by(year treat)
twoway (line y year if treat == 1) (line y year if treat == 0), legend(order(1 "Treated" 2 "Control"))
```

### graph bar
Bar chart of a statistic by group.
alias: gr bar
```stata
graph bar (mean) y, over(cat) over(d) ytitle("Mean of y")
```

### graph box
Box plot.
alias: gr box
```stata
graph box y, over(cat)
```

### lowess
Smoothed nonparametric relationship.
keywords: lpoly local polynomial
```stata
lowess y x1
twoway lpolyci y x1
```

### binscatter
Binned scatter plot (community package).
ref: https://michaelstepner.com/binscatter/
```stata
* ssc install binscatter
binscatter y x1, controls(x2) nquantiles(20)
```

### coefplot
Plot coefficients and confidence intervals (community package).
ref: https://github.com/benjann/coefplot
keywords: event study
```stata
* ssc install coefplot
regress y x1 x2 x3
coefplot, drop(_cons) xline(0)
```

### graph export
Save the current graph to a file.
alias: gr export
```stata
histogram y
graph export "hist.pdf", replace
```

### graph combine
Put several graphs in one figure.
alias: gr combine
```stata
histogram y, name(a, replace)
histogram x1, name(c, replace)
graph combine a c
```

### graph options
Titles, axis labels, legend and look.
ref: twoway options
```stata
twoway scatter y x1, title("Title") xtitle("x") ytitle("y") ///
    ylabel(, angle(horizontal)) scheme(s2mono)
```

## Time series

### tsset
Declare the time variable.
```stata
use "ts.dta", clear
generate month = mofd(date)
format month %tm
tsset month
tsline y x
```

### dfuller
Augmented Dickey-Fuller unit root test.
keywords: stationarity pperron
```stata
use "ts.dta", clear
generate month = mofd(date)
tsset month, monthly
dfuller y, lags(4)
pperron y
```

### ac and pac
Autocorrelation and partial autocorrelation plots.
ref: corrgram
```stata
use "ts.dta", clear
generate month = mofd(date)
tsset month, monthly
ac y
pac y
corrgram y, lags(12)
```

### arima
ARIMA models and forecasts.
```stata
use "ts.dta", clear
generate month = mofd(date)
tsset month, monthly
arima y, arima(1,0,1)
predict yhat, xb
```

### var
Vector autoregression.
ref: var intro
keywords: impulse response granger
```stata
use "ts.dta", clear
generate month = mofd(date)
tsset month, monthly
var y x z, lags(1/2)
vargranger
irf create base, set(irfs, replace) step(12)
irf graph oirf, impulse(x) response(y)
```

### varsoc
Choose the lag length for a VAR.
```stata
use "ts.dta", clear
generate month = mofd(date)
tsset month, monthly
varsoc y x z, maxlag(6)
```

### arch
ARCH and GARCH volatility models.
```stata
use "ts.dta", clear
generate month = mofd(date)
tsset month, monthly
arch y, arch(1) garch(1)
```

### tsfilter
Split a series into trend and cycle, for example with the HP filter.
keywords: hodrick prescott business cycle
```stata
use "ts.dta", clear
generate month = mofd(date)
tsset month, monthly
tsfilter hp cycle = y, trend(trend) smooth(129600)
```

## Programming

### local
Store text or a number in a temporary name, used as `name'.
alias: loc
ref: macro
```stata
local controls x1 x2 x3
regress y d `controls'
local n = _N
display "`n' observations"
```
note: A local disappears when the do-file or program that made it ends.

### global
A macro that stays for the whole session, used as $name.
alias: gl
ref: macro
```stata
global controls x1 x2
regress y $controls
```

### foreach
Loop over variables, words or files.
```stata
foreach v of varlist x1 x2 x3 {
    egen std_`v' = std(`v')
}
foreach word in alpha beta {
    display "`word'"
}
```

### forvalues
Loop over a range of numbers.
alias: forv
```stata
forvalues t = 2001/2005 {
    count if year == `t'
}
```

### if and else
Run code only when a condition holds.
ref: ifcmd
```stata
summarize y
if r(mean) > 0 {
    display "positive"
}
else {
    display "not positive"
}
```

### while
Repeat while a condition is true.
```stata
local i = 1
while `i' <= 3 {
    display `i'
    local ++i
}
```

### capture
Run a command and carry on even if it fails.
alias: cap
```stata
capture drop nothing
if _rc != 0 display "nothing to drop"
```

### quietly
Hide output. `noisily` shows it again inside a quiet block.
alias: qui, noi (noisily)
```stata
quietly regress y x1
display e(r2)
```

### program
Define your own command.
alias: prog, pr
```stata
capture program drop myreg
program define myreg
    syntax varlist [if]
    regress `varlist' `if', vce(robust)
end
myreg y x1 x2 if year > 2005
```

### simulate
Run a program many times and collect the results.
keywords: monte carlo
```stata
capture program drop onedraw
program define onedraw, rclass
    clear
    set obs 100
    generate x = rnormal()
    generate y = 1 + 2*x + rnormal()
    regress y x
    return scalar b = _b[x]
end
simulate b = r(b), reps(100) seed(12345): onedraw
summarize b
```

### set obs
Create an empty dataset of a chosen size, then fill it with random draws.
ref: obs
keywords: simulate random rnormal runiform
```stata
clear
set obs 1000
generate x = rnormal(0, 1)
generate u = runiform()
generate k = rpoisson(2)
```

### matrix
Create and manipulate matrices.
alias: mat
```stata
regress y x1 x2
matrix b = e(b)
matrix V = e(V)
matrix list b
```

### postfile
Collect results from a loop into a new dataset.
```stata
tempname handle
tempfile results
postfile `handle' year mean using `results'
forvalues t = 2001/2005 {
    quietly summarize y if year == `t'
    post `handle' (`t') (r(mean))
}
postclose `handle'
use `results', clear
```

### timer
Time how long code takes.
```stata
timer clear
timer on 1
regress y x1
timer off 1
timer list
```

### do and run
Run another do-file. `run` hides its output.
ref: do
run: no
```stata
do "code/01_clean.do"
run "code/helpers.do"
```
