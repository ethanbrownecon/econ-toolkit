# Find data for your question

Most research ideas live or die on data. A brilliant question is useless if nobody measured the thing you care about, and an ordinary question becomes a good project once you find the right dataset. This chapter is a crash course in working out whether data exists, where it is likely to be, and what to do when it is not there.

!!! info "In this chapter"
    Describe your ideal dataset · who collects what · five ways to search · levels of access, from download to application · what to do when the data does not exist · combining datasets · warning signs

## Step 1: Describe the dataset you wish you had

Before you search, write down what your ideal dataset looks like. It tells you what to search for, and later shows you exactly where a real dataset falls short.

| Ask | Example: *Did the 1992 New Jersey minimum wage increase cost jobs?* |
|---|---|
| **Unit**: what is one row? | A fast-food restaurant |
| **Where**: which places? | New Jersey, plus a comparison state |
| **When**: which years, how often? | Before and after April 1992 |
| **Outcome**: what are you explaining? | Employment at each restaurant |
| **Treatment**: what causes the change? | Whether the restaurant is in New Jersey |
| **Controls**: what else matters? | Chain, ownership, starting wage |
| **Size**: how many rows do you need? | Hundreds of restaurants, not a handful |

If you cannot fill in the unit and the outcome, your question is still too vague. Narrow it first. See [Find a question](../research/writing-a-paper.md#1-find-a-question).

## Step 2: Work out who would have collected it

Every dataset exists because someone needed it. Ask who had a reason to measure your variable.

| Who collects data | What they have | Examples |
|---|---|---|
| **Government statistical agencies** | Official counts: prices, jobs, output, population | Bureau of Labor Statistics, Census Bureau, Bureau of Economic Analysis, [FRED](https://fred.stlouisfed.org/) collects many of them |
| **Large surveys** | Detailed information on people and households, often for decades | Current Population Survey and American Community Survey via [IPUMS](https://www.ipums.org/), [NLSY](https://www.nlsinfo.org/), PSID |
| **Administrative records** | Data created by running a program: taxes, schools, hospitals, courts | [IRS statistics](https://www.irs.gov/statistics), [NCES](https://nces.ed.gov/) school data, Medicare |
| **International organizations** | Country-level data for the whole world | World Bank, IMF, OECD, United Nations |
| **Companies** | Prices, sales, users, listings | Zillow, Yelp, Spotify, stock exchanges |
| **Other researchers** | Data built for a published paper | Replication packages on [openICPSR](https://www.openicpsr.org/openicpsr/) and Harvard Dataverse |
| **The web** | Anything published online | Sports results, menus, job ads, government reports |
| **You** | Anything you can measure yourself | A survey, an [experiment](../experiments/index.md), hand-collected records |

!!! tip "Follow the money and the law"
    If a law requires something to be reported, such as company earnings, pollution or school test scores, the data usually exists somewhere. If a program pays out money, such as unemployment insurance or Medicaid, there are records of who received it.

## Step 3: Search in five ways

**1. Read the data section of papers on your topic.** This is the best trick. Researchers have already found the data for questions near yours. Find two or three recent papers (see [Find papers](../research/finding-papers.md)) and read their data sections and footnotes.

**2. Download replication packages.** Most economics journals now require authors to post their data and code. The AEA's packages are on [openICPSR](https://www.openicpsr.org/openicpsr/). Even if you do not replicate the paper, its data may answer your own question.

**3. Use data search engines.** [Google Dataset Search](https://datasetsearch.research.google.com/), [data.gov](https://data.gov/), [ICPSR](https://www.icpsr.umich.edu/) and [IPUMS](https://www.ipums.org/) cover thousands of datasets. Search for your **variable**, such as "teen employment by county", not your question.

**4. Ask a librarian.** Many universities have a **data librarian**, and libraries pay for datasets you may not know exist. One email can save a week.

**5. Ask a professor.** Researchers know the datasets in their field, including the obscure ones. Bring your ideal-dataset table from Step 1.

The [datasets page](datasets.md) lists the most useful sources by topic, from practice datasets to official statistics.

## Step 4: Check how you can get it

Finding a dataset is not the same as being able to use it. Data comes with different levels of access:

| Access | What it means | Time to get | Examples |
|---|---|---|---|
| **Open download** | Click and download, or use an [API](apis.md) | Minutes | FRED, World Bank, BLS, Census tables |
| **Free with registration** | Create an account and agree to the terms | A day | IPUMS, NLSY public files, many replication packages |
| **Through your university** | Your library pays for a subscription | Days | Compustat and CRSP through [WRDS](https://wrds-www.wharton.upenn.edu/), some survey data |
| **Restricted application** | Submit a project proposal; work in a secure setting | Months to years | Confidential Census microdata in [Federal Statistical Research Data Centers](https://www.census.gov/about/adrm/fsrdc.html), tax records |
| **Purchase** | Pay a company for access | Varies | Scanner data, credit records |
| **Collect it yourself** | Survey, experiment, scraping or hand collection | Weeks to months | See [web scraping](scraping.md) and [experiments](../experiments/index.md) |

!!! warning "Plan around the time"
    For a one-semester project, stick to data you can download or register for. Restricted data is realistic for a senior thesis only if you start the application early, ideally with a professor already approved to use it.

## Step 5: When the data does not exist

Do not give up straight away. Try these, roughly in order:

| Strategy | How it works | Example |
|---|---|---|
| **Use a proxy** | Measure something closely related | Nighttime lights from satellites for local GDP in countries without good statistics |
| **Change the level** | Use groups instead of individuals | County employment from public tables instead of worker-level records |
| **Combine datasets** | Merge sources that share a key, such as county and year | Add county minimum wages to county employment |
| **Build it** | Collect from the web, an API, old documents or your own survey | Scrape menu prices; digitize historical tables |
| **Change the question** | Ask a nearby question the data can answer | Not "do apps make people happier?" but "does a new app feature change how long people use it?" |

## Combining datasets

Many good projects merge two sources: an outcome from one and a policy from another. Merging needs a **key**, a variable that identifies the same unit in both datasets.

| Unit | Common key | Watch out for |
|---|---|---|
| US state or county | FIPS codes, such as `06` for California | Counties that split or merge over time |
| Country | ISO codes, such as `USA` or `DEU` | Names that differ across sources ("Korea, Rep." versus "South Korea") |
| Firm | Ticker, CUSIP or EIN | Firms that merge or change names |
| Time | Year, quarter, month | Calendar versus fiscal years; dates stored as text |

After every merge, check how many rows matched. The [Coming from Excel](../languages/from-excel.md) page shows merges in Stata, R and Python, and the [SQL guide](../languages/sql.md) explains the different kinds of join.

## Warning signs in a dataset

Before you build a project on a dataset, read its documentation and look for:

- **Changing definitions.** Surveys redesign questions, and agencies redefine industries and regions. A jump in a series may be a definition change, not a real change.
- **Changing samples.** New areas or groups added in some years.
- **Missing values coded as numbers**, such as `-9` or `999`. Check the codebook.
- **Top-coding.** High incomes are often capped at a set value to protect privacy.
- **Suppressed cells.** Small counts are often hidden in public tables.
- **Who is missing.** People without phones, firms that closed, countries at war. Missing data is rarely random.

## Checklist: can you do this project?

- [ ] I can describe one row of my data and my main outcome
- [ ] I have found at least one dataset with my outcome
- [ ] I know how to get it, and can get it in time
- [ ] It covers the places and years my question needs
- [ ] I have read the documentation and know how the key variables are defined
- [ ] I know how I would merge any second dataset I need
- [ ] I am allowed to use it: I have read the terms of use, and any personal data is handled properly

!!! note "Ethics and the law"
    Respect each dataset's terms of use and the terms of service of any website you collect from. Data about real people may need approval from your university's institutional review board (IRB), especially if you run a survey or experiment. Ask your professor before you start.

## Next

- [Datasets](datasets.md): where to download data, by topic
- [APIs](apis.md): download data straight into Stata, R or Python
- [Web scraping](scraping.md): collect data from websites
