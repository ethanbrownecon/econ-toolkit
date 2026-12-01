# How to read an economics paper

Economics papers are long, dense and full of jargon. Nobody reads them front to back like a novel. This guide shows you how professional economists read: in passes, starting with the parts that matter most, with a clear set of questions in mind.

!!! info "What you will learn"
    The parts of an empirical paper and what each one is for · reading in three passes · the four questions to ask of any paper · how to read a regression table · common jargon · a note template you can copy

## The parts of an empirical paper

Most applied economics papers follow the same structure. Knowing it lets you jump to what you need.

| Section | What it tells you | How carefully to read |
|---|---|---|
| **Abstract** | The question, the method and the main result in about 100 words | Always |
| **JEL codes and keywords** | The topic, in standard labels. See [JEL codes](../reference/jel-codes.md). | Glance |
| **Introduction** | The whole paper in miniature: question, approach, findings and contribution | **Always, closely.** The most important section. |
| **Literature review** | How the paper fits with earlier work. Often part of the introduction. | Skim, and note papers to read next |
| **Background** | The policy, program or institution being studied | When the setting is new to you |
| **Data** | Where the data come from, the sample and the key variables | Second pass |
| **Empirical strategy** | How the paper gets a causal effect: the method and its assumptions. Also called **identification**. | **Closely**, on the second pass |
| **Results** | The main tables and figures | The main table, always |
| **Robustness** | Checks that the result survives other choices | Skim the list of checks |
| **Mechanisms and heterogeneity** | Why the effect happens, and for whom it is larger | Second pass |
| **Conclusion** | Summary, policy lessons and limitations | Always |
| **Appendix** | Extra tables, proofs and data details. Often longer than the paper. | Only when you need it |

!!! tip "The introduction is the paper"
    Economists write long introductions, usually four to six pages, and they follow a formula: the question and why it matters, what the paper does, what it finds (with numbers), how it adds to the literature, and a roadmap. If you read only one section closely, read the introduction.

## Read in three passes

Do not read every paper the same way. Decide how deep to go after each pass.

=== "Pass 1: Survey (10 minutes)"

    Goal: know what the paper says, and decide whether to keep reading.

    1. Read the title, abstract and JEL codes.
    2. Read the introduction.
    3. Look at every figure and the main results table. Read their titles and notes.
    4. Read the conclusion.

    After this pass, you should be able to say the paper's question, method and main finding in one sentence each. For most papers in a literature review, this is enough.

=== "Pass 2: Understand (1 to 2 hours)"

    Goal: understand how the paper gets its result, and whether you believe it.

    1. Read the data and empirical strategy sections closely. Write down the main equation in your own words.
    2. Work through each main table: what is the outcome, what changes across columns, and what are the key numbers?
    3. Read the robustness section. Which concern does each check answer?
    4. Mark papers in the references to read next.

    Do this for papers close to your own question.

=== "Pass 3: Master (several hours)"

    Goal: understand the paper well enough to rebuild it.

    1. Read the appendix and the footnotes.
    2. Download the replication package, if there is one, and rerun the main table.
    3. Ask what you would have done differently, and what the paper could not answer.

    Do this for the one or two papers your own project builds on. The [replication projects](../projects/index.md) on this site are a guided version of this pass.

## The four questions to ask

Angrist and Pischke, in *Mostly Harmless Econometrics*, suggest asking four questions of any empirical paper. Use them on every paper you read in a second pass.

| Question | What you are looking for | Example: [Card and Krueger (1994)](../projects/replication-card-krueger.md) |
|---|---|---|
| **1. What is the causal relationship of interest?** | The effect the paper wants to measure | The effect of the minimum wage on employment |
| **2. What experiment would answer it?** | The ideal study, even if impossible | Randomly assign minimum wages to similar areas |
| **3. What is the identification strategy?** | How the paper uses real data to approximate that experiment | Compare New Jersey with Pennsylvania before and after New Jersey's increase: [difference-in-differences](../econometrics/did.md) |
| **4. What is the mode of statistical inference?** | How the paper measures uncertainty: the sample, and how standard errors are calculated | 410 restaurants; standard errors clustered by restaurant |

Then ask two of your own:

- **Do I believe the key assumption?** Every method has one: parallel trends, the exclusion restriction, no manipulation at the cutoff. Does the paper give convincing evidence for it? See the [econometrics pages](../econometrics/index.md) for what to look for with each method.
- **Is the effect big?** A result can be statistically significant but too small to matter, or large but imprecise. Convert it into something you can picture: dollars, percent, jobs.

## How to read a regression table

Most papers report their main results in a table like this one, from the [minimum wage replication](../projects/replication-card-krueger.md):

| | (1) | (2) |
|---|---:|---:|
| **New Jersey × After** | **2.754**\* | **2.750**\* |
| | (1.307) | (1.338) |
| New Jersey | −2.892\* | |
| | (1.440) | |
| After | −2.166 | |
| | (1.218) | |
| Restaurant fixed effects | No | Yes |
| Observations | 794 | 768 |
| R² | 0.007 | 0.779 |

*Notes: The outcome is full-time-equivalent employment. Standard errors clustered by restaurant in parentheses. \* p < 0.05.*

Read it in this order:

1. **The notes first.** They tell you the outcome, the sample, how standard errors were calculated and what the stars mean. Many misreadings come from skipping them.
2. **The column headers.** Each column is a separate regression. Usually the columns add controls or change the sample from left to right. Ask what changes from one column to the next.
3. **The key coefficient.** Papers put the variable of interest in the first row, often in bold. Here, 2.75 means New Jersey restaurants gained about 2.75 workers compared with Pennsylvania.
4. **The standard error**, in parentheses below each coefficient. A rough 95% confidence interval is the coefficient plus or minus two standard errors: about 0.1 to 5.4 here.
5. **The stars.** They show statistical significance. Treat them as a summary of the standard error, not the main result.
6. **Stability across columns.** If the key coefficient barely changes when the paper adds controls or fixed effects, as here, the result is less likely to be driven by those factors.
7. **The bottom rows.** The number of observations, fixed effects and R². A large jump in R² with fixed effects (from 0.007 to 0.779) is normal: fixed effects explain the permanent differences between units, not the effect you care about.

??? note "Some papers put t-statistics or confidence intervals in parentheses"
    Most economics papers report standard errors in parentheses, but not all. Some show t-statistics, some show p-values in brackets, and some show confidence intervals. The table notes always say which. Check before you interpret.

## How to read common figures

| Figure | What to look for | Learn more |
|---|---|---|
| **Event study** | Coefficients before treatment should be near zero (no pre-trends). The effect appears after treatment. | [Difference-in-differences](../econometrics/did.md) |
| **Regression discontinuity plot** | A visible jump in the outcome at the cutoff, and smooth lines on either side | [Regression discontinuity](../econometrics/rd.md) |
| **Binned scatter plot (binscatter)** | Each dot is the average of many observations. Good for showing shape, but it hides how noisy the data are. | [Data visualization](../data/visualization.md) |
| **Coefficient plot** | Estimates with confidence intervals, often across groups. Check whether the intervals overlap zero and each other. | |
| **Map** | Where the variation comes from. Watch for patterns that line up with other differences, such as the North and the South. | |

## Jargon decoder

| Phrase in a paper | What it means |
|---|---|
| "We **exploit** variation in…" | We use this source of differences to estimate the effect |
| "**Identification** comes from…" | The comparison that makes the estimate causal |
| "**Exogenous** variation" | Differences unrelated to the outcome's other causes, as if random |
| "**Endogeneity** concerns" | Worries that the estimate is biased: omitted variables, reverse causality or measurement error |
| "**Reduced form**" | The direct effect of the instrument or policy on the outcome |
| "**Robust to**…" | The result does not change much when we try this alternative |
| "**Placebo** or **falsification test**" | A test where we expect no effect. Finding one would be a warning sign. |
| "**Heterogeneity**" | The effect differs across groups |
| "**Mechanisms**" or "**channels**" | Why or how the effect happens |
| "**Economically significant**" | Large enough to matter in the real world, not just statistically significant |
| "**External validity**" | Whether the result would hold in other places, times or groups |
| "**General equilibrium effects**" | Effects that spread through prices and markets beyond the people directly treated |
| "**Back-of-the-envelope calculation**" | A rough calculation to give a sense of size |
| "**Semi-elasticity**" | The percent change in y for a one-unit change in x, from a log-level regression |
| "**Conditional on**…" | Holding this constant, or controlling for it |

For statistical terms, see the [econometrics glossary](../reference/glossary.md).

## Take notes

Use the same template for every paper. After ten papers, your notes become your literature review. Copy it into a Markdown file, a [Zotero](finding-papers.md#manage-your-papers-with-zotero) note or a spreadsheet with one row per paper.

```markdown
## Author (Year), "Title", Journal

- **Question:** one sentence
- **Data:** source, unit, years, sample size
- **Method:** OLS / DiD / IV / RD / experiment... and the comparison it makes
- **Key assumption:** and how the paper defends it
- **Main result:** with the number and its units
- **Limitations:** what it cannot answer; what I am unsure about
- **Connection to my project:** how I would use or cite it
- **Read next:** papers from its references
```

## Write about a paper

Courses often ask you to summarize or critique a paper. Two common formats:

=== "One-page summary"

    1. **The question** and why it matters (two or three sentences)
    2. **The data and method**, in plain words
    3. **The main finding**, with numbers
    4. **One strength and one weakness**
    5. **One question** the paper raises for future research

=== "Referee report"

    A referee report is what reviewers send a journal editor. Writing one is great practice at reading critically.

    1. **Summary.** One paragraph on what the paper does and finds, in your own words. Show the authors you understood it.
    2. **Main concerns.** Two to four issues that could change the conclusion, usually about the identification strategy or the data. For each, explain why it matters and suggest a check that would address it.
    3. **Minor comments.** Smaller fixes: unclear tables, missing citations, typos.
    4. **Recommendation.** Should the paper be accepted, revised or rejected, and why?

    Be specific and constructive. "The parallel trends assumption may fail because Pennsylvania had a recession; an event study with earlier data would help" is useful. "The method is unconvincing" is not.

## Good first papers

These papers are famous, readable and use methods covered on this site.

| Paper | Question | Method |
|---|---|---|
| Card and Krueger (1994), *American Economic Review* | Do minimum wages cost jobs? | [Difference-in-differences](../econometrics/did.md); [replicate it](../projects/replication-card-krueger.md) |
| Bertrand and Mullainathan (2004), "Are Emily and Greg More Employable than Lakisha and Jamal?", *American Economic Review* | Do employers discriminate by race? | A field experiment with fake résumés |
| Angrist and Lavy (1999), "Using Maimonides' Rule…", *Quarterly Journal of Economics* | Do smaller classes raise test scores? | [Regression discontinuity](../econometrics/rd.md) |
| Dell (2010), "The Persistent Effects of Peru's Mining Mita", *Econometrica* | Do colonial institutions still matter? | Geographic [regression discontinuity](../econometrics/rd.md) |
| Chetty, Hendren, Kline and Saez (2014), "Where Is the Land of Opportunity?", *Quarterly Journal of Economics* | Where in the US do poor children move up? | Descriptive analysis of tax records |

Also try any recent issue of the [Journal of Economic Perspectives](https://www.aeaweb.org/journals/jep). It is free and written for readers like you.

## Next steps

- [Find papers and manage your reading](finding-papers.md)
- [Economics journals](journals.md)
- [Write your first paper](writing-a-paper.md)
