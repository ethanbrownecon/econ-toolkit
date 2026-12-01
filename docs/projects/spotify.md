# Fun project: Your Spotify listening

Spotify Wrapped only shows what Spotify chooses to show. In this project you download your own listening history and analyze it yourself: your real top artists, when you listen, how your taste changes over time, and which artists you skip the most. Then you turn it into economics, with regressions that test whether songs wear out the more you hear them.

!!! info "What you will practice"
    Requesting your own data · reading JSON · converting time zones · grouping and summarizing · bar and line charts · thinking like an economist about revealed preference · linear regression with logs · dummy variables and interactions · the linear probability model, logit and probit · fixed effects and omitted variable bias

    **Time:** about an hour for Steps 1 to 6, and another hour for the regressions in Step 7. **Languages:** R or Python. Pick one in any tab and the whole page follows.

## Step 0: Request your data

Spotify takes a few days to prepare your data, so request it now and use the sample file while you wait.

1. Log in at [spotify.com/account/privacy](https://www.spotify.com/account/privacy/).
2. Scroll to **Download your data**.
3. Tick **Account data** and click **Request data**.
4. Confirm the request from the email Spotify sends you.
5. Within about five days, you get an email with a download link. Download and unzip the folder.

Your listening history is in files named `StreamingHistory_music_0.json`, `StreamingHistory_music_1.json` and so on. Older exports call them `StreamingHistory0.json`.

!!! tip "Practice with the sample file"
    The sample has six months of made-up listening (all artists are invented) in exactly Spotify's format. Every step below runs on it straight from this website.

    [:material-download: Download sample file](data/StreamingHistory_music_0.json){ .md-button download }

## Step 1: Load the data

Each play is one record with four fields:

| Field | Meaning |
|---|---|
| `endTime` | When the song stopped playing, in UTC |
| `artistName` | Artist |
| `trackName` | Song |
| `msPlayed` | How long it played, in milliseconds |

=== "R"

    ```r
    library(tidyverse)
    library(jsonlite)   # reads JSON files

    url <- "https://ethanbrownecon.github.io/econ-toolkit/projects/data/StreamingHistory_music_0.json"
    df <- as_tibble(fromJSON(url))
    head(df)
    ```

=== "Python"

    ```python
    import matplotlib.pyplot as plt
    import pandas as pd

    url = "https://ethanbrownecon.github.io/econ-toolkit/projects/data/StreamingHistory_music_0.json"
    df = pd.read_json(url)
    df.head()
    ```

??? note "Use your own data, including several files"
    Point the code at the unzipped folder. This reads every history file and stacks them:

    === "R"

        ```r
        files <- list.files("Spotify Account Data",
                            pattern = "^StreamingHistory_music_.*\\.json$",
                            full.names = TRUE)
        df <- as_tibble(bind_rows(lapply(files, fromJSON)))
        ```

    === "Python"

        ```python
        from pathlib import Path

        files = sorted(Path("Spotify Account Data").glob("StreamingHistory_music_*.json"))
        df = pd.concat([pd.read_json(f) for f in files], ignore_index=True)
        ```

## Step 2: Clean it

Three fixes:

1. **Time zone.** Spotify records times in UTC. Convert to your own time zone, or a song you played at 9 pm in New York shows up at 1 am. Change `America/New_York` to [your zone](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones), such as `America/Chicago`, `America/Los_Angeles` or `Europe/London`.
2. **Minutes.** Milliseconds are hard to read. Divide by 60,000.
3. **Skips.** Spotify counts a play as a stream only after 30 seconds. Mark anything shorter as a skip.

=== "R"

    ```r
    df <- df %>% mutate(
      endTime = with_tz(ymd_hm(endTime, tz = "UTC"), "America/New_York"),
      minutes = msPlayed / 60000,
      skipped = msPlayed < 30000
    )

    plays <- filter(df, !skipped)
    ```

=== "Python"

    ```python
    df["endTime"] = (
        pd.to_datetime(df["endTime"])
        .dt.tz_localize("UTC")
        .dt.tz_convert("America/New_York")
    )
    df["minutes"] = df["msPlayed"] / 60_000
    df["skipped"] = df["msPlayed"] < 30_000

    plays = df[~df["skipped"]].copy()
    ```

**Check (sample file):** 5,348 records, of which 4,222 are real plays. That is about **241 hours** of music.

## Step 3: Your real top artists

Wrapped ranks by number of plays. Ranking by hours listened can tell a different story.

=== "R"

    ```r
    top_artists <- plays %>%
      summarise(hours = sum(minutes) / 60, .by = artistName) %>%
      arrange(desc(hours)) %>%
      head(10)

    ggplot(top_artists, aes(hours, fct_reorder(artistName, hours))) +
      geom_col(fill = "#0f766e") +
      labs(x = "Hours listened", y = NULL, title = "My top 10 artists")
    ```

=== "Python"

    ```python
    top_artists = (
        plays.groupby("artistName")["minutes"].sum()
        .div(60)
        .sort_values()
        .tail(10)
    )

    top_artists.plot.barh(color="#0f766e", title="My top 10 artists")
    plt.xlabel("Hours listened")
    plt.show()
    ```

**Check:** the sample listener's number one is *The Marginal Costs*, with about 75 hours.

And your most played songs:

=== "R"

    ```r
    plays %>% count(artistName, trackName, sort = TRUE) %>% head(10)
    ```

=== "Python"

    ```python
    plays.groupby(["artistName", "trackName"]).size().sort_values(ascending=False).head(10)
    ```

## Step 4: When do you listen?

### By hour of the day

=== "R"

    ```r
    plays %>%
      mutate(hour = hour(endTime)) %>%
      summarise(hours = sum(minutes) / 60, .by = hour) %>%
      ggplot(aes(hour, hours)) +
      geom_col(fill = "#0f766e") +
      labs(x = "Hour of the day", y = "Hours listened")
    ```

=== "Python"

    ```python
    by_hour = plays.groupby(plays["endTime"].dt.hour)["minutes"].sum() / 60
    by_hour.plot.bar(color="#0f766e")
    plt.xlabel("Hour of the day")
    plt.ylabel("Hours listened")
    plt.show()
    ```

### By day of the week

=== "R"

    ```r
    plays %>%
      mutate(day = wday(endTime, label = TRUE, week_start = 1)) %>%
      summarise(hours = sum(minutes) / 60, .by = day) %>%
      arrange(day)
    ```

=== "Python"

    ```python
    days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    plays.groupby(plays["endTime"].dt.day_name())["minutes"].sum().div(60).reindex(days)
    ```

**Check:** the sample listener peaks around 6 pm and listens about 50% more per day on weekends.

## Step 5: How does your listening change over time?

=== "R"

    ```r
    plays %>%
      mutate(week = floor_date(endTime, "week", week_start = 1)) %>%
      summarise(hours = sum(minutes) / 60, .by = week) %>%
      ggplot(aes(week, hours)) +
      geom_line(colour = "#0f766e", linewidth = 1) +
      labs(x = NULL, y = "Hours per week")
    ```

=== "Python"

    ```python
    weekly = plays.set_index("endTime")["minutes"].resample("W").sum() / 60
    weekly.plot(color="#0f766e", linewidth=2)
    plt.ylabel("Hours per week")
    plt.show()
    ```

Look for jumps. Exam weeks, holidays and summer jobs usually show up clearly.

## Step 6: Think like an economist

Economists trust what people **do** more than what they **say**. This idea is called *revealed preference*. Skipping a song is a choice you make without thinking, which makes it honest data about your taste.

=== "R"

    ```r
    df %>%
      summarise(plays = n(), skip_rate = mean(skipped), .by = artistName) %>%
      filter(plays >= 50) %>%
      arrange(desc(skip_rate))
    ```

=== "Python"

    ```python
    (
        df.groupby("artistName")
        .agg(plays=("skipped", "size"), skip_rate=("skipped", "mean"))
        .query("plays >= 50")
        .sort_values("skip_rate", ascending=False)
    )
    ```

The `plays >= 50` filter keeps only artists with enough plays to trust the rate. An artist you skipped once out of two plays has a 50% skip rate that means nothing.

**Check:** in the sample, the listener's favorite artists are skipped least. *Okun's Law* is skipped 40% of the time. Is that true for you?

## Step 7: Regressions: the economics of your playlist

Now use the same tools economists use on wages and prices. Each regression below answers one question about your listening, and each one teaches one idea from your econometrics class.

!!! info "Before you start"
    Install the regression packages: `install.packages(c("fixest", "marginaleffects"))` in R, or `pip install pyfixest statsmodels` in a terminal for Python. The [linear regression](../econometrics/ols.md) and [logit and probit](../econometrics/logit.md) pages explain the methods in more depth.

### Set up the variables

Regressions need numbers, so turn each idea into a variable. A **dummy variable** is 1 when something is true and 0 when it is not.

| Variable | Meaning |
|---|---|
| `skipped` | 1 if you skipped the song, 0 if you listened |
| `weekend` | 1 on Saturday and Sunday |
| `morning` | 1 between 6:00 and 9:59 am |
| `times_heard` | How many times you had played this song before |
| `log_heard` | The log of `times_heard + 1` (the + 1 avoids the log of zero) |

=== "R"

    ```r
    library(fixest)
    library(marginaleffects)

    skips <- df %>%
      arrange(endTime) %>%
      mutate(
        skipped = as.integer(skipped),
        weekend = as.integer(wday(endTime, week_start = 1) >= 6),
        morning = as.integer(hour(endTime) >= 6 & hour(endTime) <= 9)
      ) %>%
      mutate(times_heard = row_number() - 1, .by = c(artistName, trackName)) %>%
      mutate(log_heard = log(times_heard + 1))

    # One row per day, for the first regression
    daily <- plays %>%
      mutate(date = as_date(endTime)) %>%
      summarise(hours = sum(minutes) / 60, .by = date) %>%
      mutate(weekend = as.integer(wday(date, week_start = 1) >= 6))
    ```

=== "Python"

    ```python
    import numpy as np
    import pyfixest as pf
    import statsmodels.formula.api as smf

    skips = df.sort_values("endTime").copy()
    skips["skipped"] = skips["skipped"].astype(int)
    skips["weekend"] = (skips["endTime"].dt.dayofweek >= 5).astype(int)
    skips["morning"] = skips["endTime"].dt.hour.between(6, 9).astype(int)
    skips["times_heard"] = skips.groupby(["artistName", "trackName"]).cumcount()
    skips["log_heard"] = np.log(skips["times_heard"] + 1)

    # One row per day, for the first regression
    daily = plays.groupby(plays["endTime"].dt.date)["minutes"].sum().div(60).rename("hours").reset_index()
    daily["weekend"] = (pd.to_datetime(daily["endTime"]).dt.dayofweek >= 5).astype(int)
    ```

### 7.1 Do you listen more on weekends? Linear regression

Start with one row per day and regress hours listened on the weekend dummy:

\[
\text{hours}_d = \beta_0 + \beta_1\,\text{weekend}_d + \varepsilon_d
\]

=== "R"

    ```r
    feols(hours ~ weekend, data = daily, vcov = "hetero")
    feols(log(hours) ~ weekend, data = daily, vcov = "hetero")
    ```

=== "Python"

    ```python
    pf.feols("hours ~ weekend", data=daily, vcov="hetero").summary()
    pf.feols("np.log(hours) ~ weekend", data=daily, vcov="hetero").summary()
    ```

**Check:**

| | Intercept | `weekend` |
|---|---:|---:|
| Hours per day | 1.15 | **0.57** (standard error 0.05) |
| Log hours per day | | **0.41** (standard error 0.03) |

With a dummy as the only regressor, the regression just compares two averages. The **intercept** is the weekday average, 1.15 hours. The **coefficient** is the difference: weekends add 0.57 hours, or about 34 minutes.

The log version answers in percent. A coefficient of 0.41 means roughly 41% more, but for large coefficients the exact answer is \(e^{0.41} - 1 = 50\%\). Use the exact formula whenever a log coefficient is above about 0.1.

### 7.2 Do you skip more on weekends? The linear probability model

Now switch to one row per song played. The outcome, `skipped`, is 0 or 1. Running ordinary regression on a 0/1 outcome is called a **linear probability model (LPM)**: each coefficient is a change in the **probability** of skipping.

=== "R"

    ```r
    feols(skipped ~ weekend, data = skips, vcov = "hetero")
    ```

=== "Python"

    ```python
    pf.feols("skipped ~ weekend", data=skips, vcov="hetero").summary()
    ```

**Check:** intercept **0.220**, `weekend` **−0.027** (standard error 0.011). On weekdays you skip 22.0% of songs. On weekends the rate is 2.7 **percentage points** lower, at 19.4%.

!!! tip "Percentage points, not percent"
    Going from 22.0% to 19.4% is a drop of 2.7 percentage points, but a drop of about 12 percent. Economists are careful about the difference, and you should be too. Always write "percentage points" when you subtract two rates.

### 7.3 Dummies and interactions: the commute effect

Maybe weekends are not the point. Maybe you skip more on weekday mornings, when you are rushing to class and shuffling through songs. To test this, you need an **interaction**: the product of two dummies, which is 1 only when **both** are 1.

\[
\text{skipped}_i = \beta_0 + \beta_1\,\text{weekend}_i + \beta_2\,\text{morning}_i + \beta_3\,(\text{weekend}_i \times \text{morning}_i) + \varepsilon_i
\]

=== "R"

    ```r
    # weekend * morning adds weekend, morning and their interaction
    commute <- feols(skipped ~ weekend * morning, data = skips, vcov = "hetero")
    commute

    # The skip rate in each of the four groups
    skips %>% summarise(skip_rate = mean(skipped), plays = n(), .by = c(weekend, morning))
    ```

=== "Python"

    ```python
    # weekend * morning adds weekend, morning and their interaction
    commute = pf.feols("skipped ~ weekend * morning", data=skips, vcov="hetero")
    commute.summary()

    # The skip rate in each of the four groups
    skips.groupby(["weekend", "morning"])["skipped"].agg(["mean", "size"])
    ```

**Check:**

| Coefficient | Estimate | What it measures |
|---|---:|---|
| Intercept | 0.202 | Skip rate on weekdays, outside the morning |
| `weekend` | −0.008 | Weekend minus weekday, outside the morning |
| `morning` | **0.094** | Weekday morning minus the rest of the weekday |
| `weekend × morning` | **−0.096** | How much smaller the morning effect is on weekends |

Read each group's skip rate straight from the coefficients:

| | Not morning | Morning |
|---|---:|---:|
| **Weekday** | 0.202 | 0.202 + 0.094 = **0.296** |
| **Weekend** | 0.202 − 0.008 = 0.194 | 0.202 − 0.008 + 0.094 − 0.096 = 0.192 |

The sample listener skips 30% of songs on weekday mornings and about 20% at every other time. The morning effect appears only on weekdays, and the interaction captures exactly that. The small weekend effect in 7.2 was really a **commute** effect. Leaving out the interaction would have hidden it.

??? note "Dummies for more than two groups, and the dummy variable trap"
    To compare four parts of the day, create a category and let the software make the dummies:

    === "R"

        ```r
        skips <- skips %>% mutate(part = case_when(
          hour(endTime) < 6  ~ "night",
          hour(endTime) < 10 ~ "morning",
          hour(endTime) < 17 ~ "day",
          TRUE               ~ "evening"
        ))
        feols(skipped ~ i(part, ref = "day"), data = skips, vcov = "hetero")
        ```

    === "Python"

        ```python
        skips["part"] = pd.cut(skips["endTime"].dt.hour, bins=[-1, 5, 9, 16, 23],
                               labels=["night", "morning", "day", "evening"])
        pf.feols("skipped ~ C(part, Treatment('day'))", data=skips, vcov="hetero").summary()
        ```

    The output has three dummies, not four. One category, here `day`, is left out as the **reference group**, and every coefficient is a difference from it. Including all four dummies and an intercept would be the **dummy variable trap**: the four dummies always add up to 1, exactly like the intercept, so the regression cannot separate them.

### 7.4 Logit and probit

The linear probability model is easy to read, but it can predict probabilities below 0 or above 1. **Logit** and **probit** keep predictions between 0 and 1. Their raw coefficients are hard to interpret, so report **average marginal effects**: the average change in the probability for a one-unit change in each variable.

=== "R"

    ```r
    logit  <- glm(skipped ~ weekend + morning, family = binomial(link = "logit"),  data = skips)
    probit <- glm(skipped ~ weekend + morning, family = binomial(link = "probit"), data = skips)

    avg_slopes(logit)      # average marginal effects
    avg_slopes(probit)
    feols(skipped ~ weekend + morning, data = skips, vcov = "hetero")   # LPM, to compare
    ```

=== "Python"

    ```python
    logit = smf.logit("skipped ~ weekend + morning", data=skips).fit()
    probit = smf.probit("skipped ~ weekend + morning", data=skips).fit()

    logit.get_margeff(dummy=True).summary()    # average marginal effects
    probit.get_margeff(dummy=True).summary()
    pf.feols("skipped ~ weekend + morning", data=skips, vcov="hetero").summary()   # LPM, to compare
    ```

**Check:**

| | Logit coefficient | Logit marginal effect | Probit marginal effect | LPM |
|---|---:|---:|---:|---:|
| `weekend` | −0.160 | −0.026 | −0.026 | −0.026 |
| `morning` | 0.336 | **0.059** | **0.059** | **0.059** |

The raw logit coefficient, 0.336, is on a scale nobody can picture. The marginal effects are in probability, and all three models agree: mornings raise the chance of a skip by about 6 percentage points. This is common. When the average probability is not close to 0 or 1, the LPM, logit and probit usually tell the same story.

### 7.5 Do songs wear out? Diminishing marginal utility

Economics predicts **diminishing marginal utility**: the tenth play of a song should be less enjoyable than the first. If so, you should skip a song more the more times you have heard it.

=== "R"

    ```r
    naive <- feols(skipped ~ log_heard, data = skips, vcov = "hetero")
    fe    <- feols(skipped ~ log_heard | artistName, data = skips, vcov = "hetero")
    etable(naive, fe)
    ```

=== "Python"

    ```python
    naive = pf.feols("skipped ~ log_heard", data=skips, vcov="hetero")
    fe = pf.feols("skipped ~ log_heard | artistName", data=skips, vcov="hetero")
    pf.etable([naive, fe])
    ```

**Check:**

| | Without artist fixed effects | With artist fixed effects |
|---|---:|---:|
| `log_heard` | −0.006 (standard error 0.004) | **0.022** (standard error 0.005) |

The first regression says songs you have heard more are skipped slightly **less**, the opposite of the theory. The second says they are skipped **more**. Which is right?

This is **omitted variable bias**. Songs by your favorite artists are heard most often **and** skipped least, because you like those artists. The first regression mixes the effect of hearing a song again with how much you like the artist. Adding **artist fixed effects**, a dummy for each artist, compares songs only with other songs by the same artist. Within an artist, every doubling of plays (a rise of about 0.69 in `log_heard`) raises the chance of a skip by about 1.5 percentage points. Songs do wear out.

This is the same problem economists face with wages and education: people with more education differ in many other ways. Fixed effects are one fix. See the [panel data page](../econometrics/panel.md) for more.

### What the regressions show

| Question | Method | Answer for the sample listener |
|---|---|---|
| Do I listen more on weekends? | Linear regression, logs | Yes, about 50% more |
| Do I skip more on weekends? | Linear probability model | Slightly less, by 2.7 percentage points |
| Is it really my commute? | Dummies and an interaction | Yes: 30% skips on weekday mornings, about 20% otherwise |
| Do the models agree? | Logit and probit marginal effects | Yes, within a fraction of a percentage point |
| Do songs wear out? | Fixed effects | Yes, but only once you compare within an artist |

Run the same code on your own data. Your answers will be different, and that is the fun part. If a result surprises you, ask what omitted variable might explain it.

## Go further

Pick one and try it on your own data.

1. **Your top artist each month.** Group by month and take the most-played artist. Does your favorite change?
2. **Binge sessions.** Find the day you listened the most. What were you doing?
3. **Discovery rate.** For each month, what share of plays were artists you had never played before?
4. **Night owl score.** What share of your listening happens between midnight and 5 am?
5. **Your own regression.** Pick a question and test it with Step 7's tools. Do you skip more late at night? Is a new artist skipped more than one you know? Do you listen longer on rainy days? (Merge in weather data with an [API](../data/apis.md).)
6. **Extended history.** Request **Extended streaming history** on the same Spotify page. It covers your whole account, back to the day you signed up, and takes up to 30 days. The column names differ: `ts` for the time, `master_metadata_album_artist_name` for the artist and `ms_played` for the milliseconds.

!!! warning "Your data, your choice"
    Your listening history is personal. Do not upload it to a public GitHub repository. If you share your analysis, share the charts, not the raw files.
