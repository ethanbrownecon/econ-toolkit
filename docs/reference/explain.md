# Regression output explainer

Paste the output of a regression and get every number explained in plain English: what each coefficient means, whether it is statistically significant, and what the model details at the top are telling you.

<div id="ex-app" class="ex">
  <textarea data-ex="input" rows="14" spellcheck="false" placeholder="Paste regression output here, including the header and the coefficient table" aria-label="Regression output"></textarea>
  <div class="ex-buttons">
    <button type="button" class="md-button md-button--primary" data-ex="go">Explain</button>
    <span>or try an example:</span>
    <button type="button" class="md-button" data-ex-sample="stata">Stata</button>
    <button type="button" class="md-button" data-ex-sample="r">R</button>
    <button type="button" class="md-button" data-ex-sample="python">Python</button>
    <button type="button" class="md-button" data-ex-sample="logit">Logit</button>
  </div>
  <div class="ex-output" data-ex="output" aria-live="polite"></div>
</div>

<textarea id="ex-sample-stata" hidden>
. regress lwage educ exper tenure female, vce(robust)

Linear regression                               Number of obs     =        526
                                                F(4, 521)         =      73.76
                                                Prob &gt; F          =     0.0000
                                                R-squared         =     0.3923
                                                Root MSE          =     .41596

------------------------------------------------------------------------------
             |               Robust
       lwage | Coefficient  std. err.      t    P&gt;|t|     [95% conf. interval]
-------------+----------------------------------------------------------------
        educ |   .0874623   .0079888    10.95   0.000     .0717681    .1031566
       exper |   .0046294   .0016195     2.86   0.004     .0014478     .007811
      tenure |    .017367   .0035547     4.89   0.000     .0103836    .0243503
      female |  -.3011459   .0376706    -7.99   0.000    -.3751508   -.2271409
       _cons |   .5013479   .1152586     4.35   0.000     .2749191    .7277767
------------------------------------------------------------------------------
</textarea>
<textarea id="ex-sample-r" hidden>
Call:
lm(formula = lwage ~ educ + exper + tenure + female, data = wage1)

Residuals:
     Min       1Q   Median       3Q      Max 
-1.91588 -0.26192 -0.02399  0.26349  1.27352 

Coefficients:
             Estimate Std. Error t value Pr(&gt;|t|)    
(Intercept)  0.501348   0.101902   4.920 1.16e-06 ***
educ         0.087462   0.006939  12.605  &lt; 2e-16 ***
exper        0.004629   0.001627   2.845  0.00461 ** 
tenure       0.017367   0.002976   5.835 9.45e-09 ***
female      -0.301146   0.037246  -8.085 4.37e-15 ***
---
Signif. codes:  0 ‘***’ 0.001 ‘**’ 0.01 ‘*’ 0.05 ‘.’ 0.1 ‘ ’ 1

Residual standard error: 0.416 on 521 degrees of freedom
Multiple R-squared:  0.3923,	Adjusted R-squared:  0.3876 
F-statistic: 84.07 on 4 and 521 DF,  p-value: &lt; 2.2e-16
</textarea>
<textarea id="ex-sample-python" hidden>
                            OLS Regression Results                            
==============================================================================
Dep. Variable:                  lwage   R-squared:                       0.392
Model:                            OLS   Adj. R-squared:                  0.388
Method:                 Least Squares   F-statistic:                     73.76
Date:                Tue, 01 Dec 2026   Prob (F-statistic):           1.64e-49
Time:                        01:46:36   Log-Likelihood:                -282.46
No. Observations:                 526   AIC:                             574.9
Df Residuals:                     521   BIC:                             596.2
Df Model:                           4                                         
Covariance Type:                  HC1                                         
==============================================================================
                 coef    std err          z      P&gt;|z|      [0.025      0.975]
------------------------------------------------------------------------------
Intercept      0.5013      0.115      4.350      0.000       0.275       0.727
educ           0.0875      0.008     10.948      0.000       0.072       0.103
exper          0.0046      0.002      2.858      0.004       0.001       0.008
tenure         0.0174      0.004      4.886      0.000       0.010       0.024
female        -0.3011      0.038     -7.994      0.000      -0.375      -0.227
==============================================================================
Omnibus:                       12.037   Durbin-Watson:                   1.775
Prob(Omnibus):                  0.002   Jarque-Bera (JB):               22.360
Skew:                           0.012   Prob(JB):                     1.40e-05
Kurtosis:                       4.010   Cond. No.                         141.
==============================================================================

Notes:
[1] Standard Errors are heteroscedasticity robust (HC1)
</textarea>
<textarea id="ex-sample-logit" hidden>
. logit inlf educ age kidslt6 nwifeinc

Iteration 0:  Log likelihood =  -514.8732  
Iteration 1:  Log likelihood = -454.98081  
Iteration 2:  Log likelihood = -454.66422  
Iteration 3:  Log likelihood = -454.66394  
Iteration 4:  Log likelihood = -454.66394  

Logistic regression                                     Number of obs =    753
                                                        LR chi2(4)    = 120.42
                                                        Prob &gt; chi2   = 0.0000
Log likelihood = -454.66394                             Pseudo R2     = 0.1169

------------------------------------------------------------------------------
        inlf | Coefficient  Std. err.      z    P&gt;|z|     [95% conf. interval]
-------------+----------------------------------------------------------------
        educ |   .2623955   .0405677     6.47   0.000     .1828843    .3419066
         age |  -.0521282   .0113799    -4.58   0.000    -.0744324   -.0298241
     kidslt6 |  -1.458349   .1948172    -7.49   0.000    -1.840183   -1.076514
    nwifeinc |  -.0354818   .0078547    -4.52   0.000    -.0508767   -.0200869
       _cons |   .3534147   .6905003     0.51   0.609     -.999941     1.70677
------------------------------------------------------------------------------
</textarea>

## What it can read

| Language | Commands |
|---|---|
| Stata | `regress`, `logit`, `probit`, `ivregress`, `reghdfe` |
| R | `summary()` of `lm`, `glm` and `feols` |
| Python | `.summary()` in statsmodels and pyfixest |

It recognizes the standard layout of each program's output. It does not use AI, and your output never leaves your browser. It cannot know how your variables are coded, so check the explanations against what you know about your data, especially for 0/1 variables and logs.

For a full walk-through of a regression table, read [how to read a regression table](../research/reading-papers.md#how-to-read-a-regression-table) and the [linear regression](../econometrics/ols.md) chapter.
