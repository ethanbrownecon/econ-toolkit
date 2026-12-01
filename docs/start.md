# How to use this book

New to all of this? This page gives you an order to work through the site, so you always know what to do next. You do not need to read everything. Pick the path that matches your goal.

!!! tip "How long does it take?"
    The core path takes about **six weeks at three to four hours a week**. Each step lists what to read and what to do. Tick the boxes as you go. They reset when you reload the page, so keep your own notes too.

## Features that help you learn

- **Run code in your browser.** Most R code blocks, and Python blocks that do not use pyfixest, have a **▶ Run** button. R and Python start inside your browser, with nothing to install. The first run takes 10 to 60 seconds while packages download. Running a block also runs the earlier code on the page, so data and variables carry over. Stata cannot run in a browser.
- **Interactive demos.** The chapters on [linear regression](econometrics/ols.md), [instrumental variables](econometrics/iv.md), [regression discontinuity](econometrics/rd.md) and [difference-in-differences](econometrics/did.md) have simulations you control with sliders.
- **Tools.** [Which method should I use?](econometrics/index.md#which-method-should-i-use), the [data source finder](data/datasets.md#find-a-source), the [command translator](reference/translator.md) and the [regression output explainer](reference/explain.md).
- **Track your progress.** Press **Mark as read** at the end of a page. A check mark appears in the sidebar, and the home page shows how far you have come. It is saved in your browser only.
- **Read offline.** [Download the whole book as a PDF](https://ethanbrownecon.github.io/econ-toolkit/econ-toolkit.pdf).

## The core path

### Week 1: Set up your computer

- [ ] [Choose an editor](setup/index.md): Stata's Do-file Editor, RStudio, VS Code or Jupyter, and open a project folder
- [ ] Learn the [command line basics](setup/command-line.md): moving between folders and running a script
- [ ] Install one language: Stata (through your university), [R](languages/r.md#set-up) or [Python](languages/python.md#set-up)
- [ ] Learn enough [Markdown](setup/markdown.md) to write a README

**Goal:** you can open a terminal in a project folder and run a one-line script.

### Week 2: Learn your language

- [ ] Read the guide for your language: [Stata](languages/stata.md), [R](languages/r.md) or [Python](languages/python.md)
- [ ] Download the matching [template](templates/index.md) and set up the standard project folder
- [ ] Work through [Project 1: Wages and education](projects/wages.md)

**Goal:** you can load a dataset, clean it and run a regression.

### Week 3: Save your work properly

- [ ] Learn [Git & GitHub](setup/git.md) and put your Project 1 folder on GitHub
- [ ] Read [reproducible research](research/reproducibility.md) and add a master script to your project

**Goal:** your project runs from start to finish with one command, and its history is saved.

### Week 4: Find and chart data

- [ ] Browse the [datasets](data/datasets.md) page
- [ ] Work through [Project 2: The economy in charts](projects/fred.md)
- [ ] Read [data visualization](data/visualization.md) and remake one of your charts using its rules

**Goal:** you can download real data and make a clear, labeled chart.

### Week 5: Think about cause and effect

- [ ] Read the [econometrics overview](econometrics/index.md)
- [ ] Read [linear regression](econometrics/ols.md) and [difference-in-differences](econometrics/did.md), running the code
- [ ] Read one more method that interests you
- [ ] Keep the [glossary](reference/glossary.md) open for unfamiliar terms

**Goal:** you can explain why a regression coefficient is not always a causal effect, and name a design that does better.

### Week 6: Do real research

- [ ] Work through one replication. The [minimum wage replication](projects/replication-card-krueger.md) (difference-in-differences) is the gentlest start. Then try the [Hansen replication](projects/replication-hansen.md) (regression discontinuity), the [Castle Doctrine replication](projects/replication-castle.md) (staggered difference-in-differences), the [LaLonde replication](projects/replication-lalonde.md) (matching) or the [Card replication](projects/replication-card.md) (instrumental variables)
- [ ] Write up your results following [Write your first paper](research/writing-a-paper.md), using the [paper template](templates/paper.md), with one table and one figure exported from code

**Goal:** you have replicated a published paper and written it up like a researcher.

## Paths by goal

### "I am taking my first econometrics class"

1. Set up your language: [Stata](languages/stata.md), [R](languages/r.md) or [Python](languages/python.md)
2. [Linear regression](econometrics/ols.md), then [logit and probit](econometrics/logit.md)
3. [Project 1](projects/wages.md) for hands-on practice
4. [Fixed effects](econometrics/panel.md) and [instrumental variables](econometrics/iv.md) when your class reaches them
5. [LaTeX](research/latex.md) for problem sets with equations

### "I am starting a research assistant job"

1. [Git & GitHub](setup/git.md): you will use it daily
2. The [Stata guide](languages/stata.md) and the [do-file template](templates/stata.md): most economics RA work is in Stata
3. [Reproducible research](research/reproducibility.md): what professors expect from your code
4. [Difference-in-differences](econometrics/did.md) and [regression discontinuity](econometrics/rd.md): the most common designs in applied work
5. The [Hansen replication](projects/replication-hansen.md): practice for the tasks you will be given

### "I am writing a senior thesis"

1. Browse the [fields of economics](fields/index.md) for a question and starter data, then choose a [method](econometrics/index.md#which-method-should-i-use)
2. [Find](research/finding-papers.md) and [read](research/reading-papers.md) the key papers on your question
3. Find data on the [datasets](data/datasets.md) page, or with [APIs](data/apis.md) and [web scraping](data/scraping.md)
4. Set up your project with a [template](templates/index.md) and [Git](setup/git.md)
5. Make charts with [data visualization](data/visualization.md) and follow [Write your first paper](research/writing-a-paper.md)
6. Use the [replication checklist](research/reproducibility.md#replication-package-checklist) before you submit

### "I know Stata and want to learn R or Python"

1. [Coming from Stata](languages/from-stata.md): every common command, translated
2. The [R guide](languages/r.md) or [Python guide](languages/python.md)
3. Redo [Project 1](projects/wages.md) in the new language
4. Try something Stata finds hard: the [Spotify project](projects/spotify.md), [APIs](data/apis.md) or [web scraping](data/scraping.md)

### "I want a job in data or economic consulting"

1. [Python](languages/python.md) and [SQL](languages/sql.md): the most requested skills
2. [Data visualization](data/visualization.md), including the dashboards section
3. [Machine learning](econometrics/machine-learning.md)
4. Put two projects on GitHub to show employers: [Project 2](projects/fred.md) and one of your own

## When you get stuck

- Work through the [troubleshooting](reference/troubleshooting.md) routine and error tables.
- Every guide ends with a **Common errors** table. Check it first.
- Search the exact error message online, in quotes.
- See [where to ask for help](reference/resources.md#where-to-ask-for-help) on the Resources page.
- Found a mistake on this site? [Open an issue](https://github.com/ethanbrownecon/econ-toolkit/issues/new/choose).
