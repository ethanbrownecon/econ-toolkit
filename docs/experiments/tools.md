# Surveys, recruitment and other tools

Beyond [oTree](otree.md) and [z-Tree](ztree.md), experiments rely on tools to build surveys, recruit participants, collect data in the field and register designs. This page compares the main options.

## Surveys

| Tool | Best for | Cost |
|---|---|---|
| [Qualtrics](https://www.qualtrics.com/) | Professional surveys and survey experiments: randomized question versions, branching logic, embedded data | Most universities have a license |
| [Google Forms](https://www.google.com/forms/about/) | Quick, simple questionnaires | Free |
| [REDCap](https://projectredcap.org/) | Secure data collection for health studies with sensitive data | Free through member institutions |
| [oTree](otree.md) | Surveys combined with games or real-money payments | Free |

!!! tip "Survey experiments in Qualtrics"
    Use a **Randomizer** element in the Survey Flow to show each respondent one version of a question at random, and set **Evenly Present Elements** so the versions get equal numbers. The randomizer records which version each person saw, so you can compare answers across versions.

## Interactive experiments

| Tool | Best for |
|---|---|
| [oTree](otree.md) | Interactive games in the browser, written in Python. The most flexible choice. |
| [z-Tree](ztree.md) | Lab games on Windows computers, in labs that already use it |
| [LIONESS Lab](https://lioness-lab.org/) | Interactive online experiments built in a web interface with little programming, designed for participants who drop out or wait |
| [jsPsych](https://www.jspsych.org/) and [PsychoPy](https://www.psychopy.org/) | Individual tasks with precise timing, such as reaction times or attention tests, common in psychology |

## Recruiting participants

| Tool | What it does |
|---|---|
| [Prolific](https://www.prolific.com/) | Online participants, mostly from the US and UK, screened by characteristics such as age or country. Widely used in economics. |
| Amazon Mechanical Turk and CloudResearch | Online workers. Data quality varies: use attention checks. |
| [ORSEE](https://www.orsee.org/) and [hroot](https://www.hroot.com/) | Manage a university lab's participant pool: sign-ups, invitations and show-ups |

!!! warning "Check data quality in online studies"
    Online samples can include inattentive participants and bots. Add attention checks, check completion times, and decide your exclusion rules **before** collecting data. Write them into your [pre-registration](design.md#pre-register-your-study).

## Field surveys

Field experiments in schools, villages or firms usually collect data with surveyors using tablets or phones, often without internet access.

| Tool | Notes |
|---|---|
| [SurveyCTO](https://www.surveycto.com/) | Common in development economics. Strong data security and quality checks. Paid, with discounts for students. |
| [ODK](https://getodk.org/) | Open-source standard behind several other tools. Works offline. |
| [KoboToolbox](https://www.kobotoolbox.org/) | Free, built on ODK, widely used by humanitarian organizations |

All three use the **XLSForm** format: you design the survey as a spreadsheet, which makes long questionnaires easy to edit and review.

## Design and registration

| Tool | Use |
|---|---|
| [Power and randomization code](design.md) | Decide sample sizes and assign treatments in Stata, R or Python |
| [AEA RCT Registry](https://www.socialscienceregistry.org/) | Register randomized trials. Required by many economics journals. |
| [OSF Registries](https://osf.io/registries) and [AsPredicted](https://aspredicted.org/) | Pre-register any study |

## Paying participants

Economics experiments pay participants based on their decisions, so their choices have real consequences. Plan payments from the start:

- Announce the exchange rate from points to money in the instructions.
- Budget for a show-up fee plus average earnings. Online platforms such as Prolific also set a minimum hourly rate.
- Keep records your university's finance office will accept, and follow your IRB's rules on payment and privacy.
