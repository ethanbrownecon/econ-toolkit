# oTree

[oTree](https://www.otree.org/) is free, open-source software for interactive experiments, surveys and games. Participants take part in a web browser, so the same experiment runs in a lab, online or on phones in the field. You write experiments in Python and HTML.

!!! info "What you will build"
    A complete three-player **public goods game**: each player gets 100 points and chooses how many to put in a group account. The account is doubled and split equally, so everyone gains if all contribute, but each player gains most by keeping their own points. You will run it in your browser, test it with automatic bots and export the data.

    **You need:** Python installed (see the [Python guide](../languages/python.md#set-up)) and basic Python.

## Install

In a terminal, in a new folder:

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install otree requests
```

`requests` is needed only for the test bots. Check the install with `otree --version`.

## Create a project and an app

```bash
otree startproject my_experiment   # answer "n" to sample games for now
cd my_experiment
otree startapp public_goods
```

!!! tip "Look at the sample games"
    Run `otree startproject samples` and answer `y` to get a folder of ready-made games: public goods, trust, dictator, prisoner's dilemma, auctions and more. They are the best way to learn how oTree code is organized.

An oTree **project** contains one or more **apps**. Each app is one part of the experiment, such as instructions, a game or a questionnaire.

| File | What it holds |
|---|---|
| `settings.py` | Session settings: which apps run, in what order, and for how many participants |
| `public_goods/__init__.py` | The app's rules: constants, data fields, payoffs and page order |
| `public_goods/*.html` | One HTML template per page participants see |
| `public_goods/tests.py` | Bots that play the game automatically, to test it |

## Write the game

Replace `public_goods/__init__.py` with:

```python title="public_goods/__init__.py"
from otree.api import *

doc = """
Public goods game: each player keeps points or contributes them to a group account.
"""


class C(BaseConstants):
    NAME_IN_URL = 'public_goods'
    PLAYERS_PER_GROUP = 3
    NUM_ROUNDS = 1
    ENDOWMENT = cu(100)
    MULTIPLIER = 2


class Subsession(BaseSubsession):
    pass


class Group(BaseGroup):
    total_contribution = models.CurrencyField()
    individual_share = models.CurrencyField()


class Player(BasePlayer):
    contribution = models.CurrencyField(
        min=0,
        max=C.ENDOWMENT,
        label="How many points do you contribute to the group account?",
    )


def set_payoffs(group: Group):
    players = group.get_players()
    group.total_contribution = sum(p.contribution for p in players)
    group.individual_share = group.total_contribution * C.MULTIPLIER / C.PLAYERS_PER_GROUP
    for p in players:
        p.payoff = C.ENDOWMENT - p.contribution + group.individual_share


# PAGES
class Contribute(Page):
    form_model = 'player'
    form_fields = ['contribution']


class ResultsWaitPage(WaitPage):
    after_all_players_arrive = set_payoffs


class Results(Page):
    pass


page_sequence = [Contribute, ResultsWaitPage, Results]
```

| Part | What it does |
|---|---|
| `C` | Constants: group size, number of rounds, endowment, multiplier. `cu()` marks an amount as currency. |
| `Group`, `Player` | The data saved for each group and each player. Every field becomes a column in your data. |
| `set_payoffs` | Calculates payoffs once everyone in the group has decided |
| `Contribute` | A page with a form for `contribution`. oTree enforces the `min` and `max`. |
| `ResultsWaitPage` | Waits for the whole group, then runs `set_payoffs` |
| `page_sequence` | The order participants see the pages |

### The pages

Delete `MyPage.html`, then create these two templates.

```html title="public_goods/Contribute.html"
{{ block title }}Contribute{{ endblock }}

{{ block content }}
    <p>
        You are in a group of {{ C.PLAYERS_PER_GROUP }} players. Each player has {{ C.ENDOWMENT }}.
    </p>
    <p>
        Points contributed to the group account are multiplied by {{ C.MULTIPLIER }}
        and shared equally among all group members, whether or not they contributed.
    </p>

    {{ formfields }}
    {{ next_button }}
{{ endblock }}
```

```html title="public_goods/Results.html"
{{ block title }}Results{{ endblock }}

{{ block content }}
    <p>You contributed {{ player.contribution }}.</p>
    <p>Your group contributed {{ group.total_contribution }} in total.</p>
    <p>Each member receives {{ group.individual_share }} from the group account.</p>
    <p><strong>Your payoff: {{ player.payoff }}</strong></p>

    {{ next_button }}
{{ endblock }}
```

### Register the session

In `settings.py`, replace the commented-out `SESSION_CONFIGS` with:

```python title="settings.py"
SESSION_CONFIGS = [
    dict(
        name='public_goods',
        display_name='Public goods game',
        app_sequence=['public_goods'],
        num_demo_participants=3,
    ),
]
```

## Run it in your browser

```bash
otree devserver
```

Open <http://localhost:8000>, click **Public goods game**, and open the three participant links in separate browser tabs. Play as all three players. The **admin** pages let you monitor the session and download data.

!!! note "If oTree says to delete your database"
    After an oTree update, it may ask you to delete `db.sqlite3`. That file only holds test sessions from `devserver`, so it is safe to delete in development. Never delete the database of a live experiment.

## Test it with bots

Bots play your experiment automatically, which catches bugs before real participants do. Create `public_goods/tests.py`:

```python title="public_goods/tests.py"
from otree.api import Bot, cu, expect

from . import Contribute, Results


class PlayerBot(Bot):
    def play_round(self):
        yield Contribute, dict(contribution=cu(50))
        # Everyone gives 50: the group account is 150 x 2 / 3 = 100 each
        expect(self.player.payoff, cu(150))
        yield Results
```

Then run:

```bash
otree test public_goods             # play one session with bots
otree test public_goods 6 --export  # six bots (two groups), and save the data
```

**Check:** the output ends with **"Bots completed session"**. If a payoff were wrong, `expect` would stop the test and say so.

## Analyze the data

Download data from the **Data** tab in the admin pages, or use the `--export` folder from the bots. The app's file, `public_goods.csv`, has one row per player, with columns such as `player.contribution`, `player.payoff` and `group.id_in_subsession`.

=== "Stata"

    ```stata
    import delimited "public_goods.csv", clear
    * Stata removes the dots: player.contribution becomes playercontribution
    summarize playercontribution playerpayoff
    collapse (mean) playercontribution, by(groupid_in_subsession)
    ```

=== "R"

    ```r
    library(tidyverse)

    pg <- read_csv("public_goods.csv")
    pg %>% summarise(mean_contribution = mean(player.contribution),
                     .by = group.id_in_subsession)
    ```

=== "Python"

    ```python
    import pandas as pd

    pg = pd.read_csv("public_goods.csv")
    pg.groupby("group.id_in_subsession")["player.contribution"].mean()
    ```

## Going further

| Task | How |
|---|---|
| Several rounds | Set `NUM_ROUNDS = 10`. Use `player.in_all_rounds()` to show history. |
| Treatments | Add `dict(name=..., multiplier=1.5)` entries to `SESSION_CONFIGS` and read `player.session.config['multiplier']` |
| Random treatment assignment | Set a treatment in a `creating_session` function |
| Pay participants in money | Set `real_world_currency_per_point` and `participation_fee` in `SESSION_CONFIG_DEFAULTS` |
| Run a lab session | Create a **room** with participant labels, so each lab computer has a fixed link |
| Run online | Put oTree on a server: [oTree Hub](https://www.otreehub.com/), a cloud host, or your university's server. See the [server setup guide](https://otree.readthedocs.io/en/latest/server/intro.html). |

## Common errors

| Problem | Fix |
|---|---|
| `command not found: otree` | Activate your virtual environment, or `pip install otree` |
| "Please delete your database (db.sqlite3)" | In development, delete `db.sqlite3` and restart `otree devserver` |
| A template shows nothing | Check spelling of `{{ block content }}` and that every block ends with `{{ endblock }}` |
| "You need to install requests to run bots" | `pip install requests` |
| Participants stuck on a wait page | Not everyone in the group has arrived. With 3 per group, the session needs a multiple of 3 participants. |

## Learn more

- [oTree documentation](https://otree.readthedocs.io/): the full reference, with tutorials
- Chen, Schonger and Wickens (2016), "oTree: An Open-Source Platform for Laboratory, Online, and Field Experiments", *Journal of Behavioral and Experimental Finance*: the paper to cite when you use oTree
