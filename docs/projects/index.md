# Projects

Learn by doing. Each project takes one dataset from start to finish, with every step shown in Stata, R or Python and a "Check" after each step, so you know you are on track.

## First projects

| Project | What you do | Time | Languages |
|---|---|---|---|
| [Wages and education](wages.md) | Load a survey, clean it, summarize it, chart it and run your first wage regression | 45 minutes | Stata, R, Python |
| [The economy in charts](fred.md) | Download macro data from FRED and test Okun's law | 1 hour | Stata, R, Python |

## Replications

Reproduce the main results of famous papers, one method each. Start with the minimum wage study.

| Paper | Question | Method | Time |
|---|---|---|---|
| [Card and Krueger (1994)](replication-card-krueger.md) | Do minimum wages cost jobs? | [Difference-in-differences](../econometrics/did.md), two-by-two | 60 minutes |
| [Hansen (2015)](replication-hansen.md) | Do harsher punishments deter drunk driving? | [Regression discontinuity](../econometrics/rd.md) | 90 minutes |
| [Cheng and Hoekstra (2013)](replication-castle.md) | Do "stand your ground" laws increase homicides? | [Difference-in-differences](../econometrics/did.md), staggered | 90 minutes |
| [LaLonde (1986)](replication-lalonde.md) | Can observational methods recover an experiment? | [Matching](../econometrics/matching.md) | 90 minutes |
| [Card (1995)](replication-card.md) | What is a year of college worth? | [Instrumental variables](../econometrics/iv.md) | 90 minutes |

All five run in Stata, R and Python, and every number has been checked against the paper.

## Just for fun

| Project | What you do | Time | Languages |
|---|---|---|---|
| [Your Spotify listening](spotify.md) | Analyze your own listening history, then run regressions on what makes you skip a song | 2 hours | R, Python |
| [Home advantage](home-advantage.md) | Use COVID's empty stadiums to test whether crowds cause home advantage | 1 hour | Stata, R, Python |

!!! tip "Before you start"
    Set up your editor with the [VS Code guide](../setup/vscode.md). When you finish a project, move your code into a [template](../templates/index.md) so you can rerun it with one click.

## Ideas for your own project

Every [field page](../fields/index.md) has a starter project with code and more ideas for its area. A few more:

Once you have done one guided project, try one of these with the [datasets](../data/datasets.md) page:

- **Your city in numbers.** Pull your county's unemployment rate and house prices from FRED and chart them since 2000.
- **Countries over time.** Use the World Bank [API](../data/apis.md) to compare GDP per capita and life expectancy for five countries.
- **Price tracker.** [Scrape](../data/scraping.md) a practice bookshop and study how price relates to rating.
- **Replicate a chart.** Pick a chart from [Our World in Data](https://ourworldindata.org/) and rebuild it from the raw data.
