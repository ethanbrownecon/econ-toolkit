# RStudio and Positron

**RStudio** is the most popular editor for R. It puts your script, the R console, your data and your plots in one window. **Positron**, from the same company (Posit), is a newer editor built for both R and Python.

## Install

1. Install R from [CRAN](https://cloud.r-project.org/).
2. Install [RStudio Desktop](https://posit.co/download/rstudio-desktop/), which is free.
3. Open RStudio. It finds R automatically.

## The four panes

| Pane | Default position | What it shows |
|---|---|---|
| **Source** | Top left | Your scripts (`.R`) and documents (`.qmd`, `.Rmd`) |
| **Console** | Bottom left | Where code runs and output appears. The **Terminal** tab is a command line. |
| **Environment** | Top right | Every object you have created: datasets, models, values. Click a dataset to view it. The **History** and **Git** tabs are here too. |
| **Files / Plots / Packages / Help / Viewer** | Bottom right | Your project's files, charts, installed packages, help pages and tables from `modelsummary` |

## Use RStudio Projects

Always work inside an **RStudio Project**.

1. **File → New Project → New Directory** (or **Existing Directory** for a folder you already have).
2. RStudio creates a `.Rproj` file. Double-click it to open the project.
3. R's working directory is now the project folder, so relative paths like `data/raw/survey.csv` just work. [`here()`](../templates/r.md) finds the project folder too.

## Run code

| Action | Mac | Windows |
|---|---|---|
| Run the current line or selection | ++cmd+enter++ | ++ctrl+enter++ |
| Run the whole script | ++cmd+shift+s++ | ++ctrl+shift+s++ |
| Insert `<-` | ++option+minus++ | ++alt+minus++ |
| Insert the pipe `%>%` (or `|>`) | ++cmd+shift+m++ | ++ctrl+shift+m++ |
| Comment or uncomment lines | ++cmd+shift+c++ | ++ctrl+shift+c++ |
| Restart R | ++cmd+shift+f10++ | ++ctrl+shift+f10++ |
| New script | ++cmd+shift+n++ | ++ctrl+shift+n++ |
| Jump between sections | Click the section list at the bottom of the script | Same |

Comments ending in four dashes, such as `# 1. Load data ----`, become sections you can jump between and fold. The [R template](../templates/r.md) uses them.

## Change two settings now

Go to **Tools → Global Options → General** and set:

- **Restore .RData into workspace at startup:** off
- **Save workspace to .RData on exit:** Never

By default RStudio saves everything in memory when you quit and reloads it next time. That hides mistakes: a script can seem to work only because an object from last week is still lurking. Starting clean every time keeps your work [reproducible](../reproducible-research/README.md).

!!! tip "Restart R often"
    Restart R (++cmd+shift+f10++ or ++ctrl+shift+f10++), then run your script from the top. If it still works, it does not depend on anything you typed by hand.

## Other useful features

| Feature | Where |
|---|---|
| Write papers and reports with code | **File → New File → Quarto Document**. Click **Render** to produce HTML, PDF or Word. |
| Use Git | **Tools → Version Control → Project Setup**, then the **Git** tab. See [Git & GitHub](../git-github/README.md). |
| Look at a dataset | Click it in the Environment pane, or run `View(df)` |
| Find help | Put the cursor on a function name and press ++f1++ |
| Change the theme and font | **Tools → Global Options → Appearance** |

## Positron

[Positron](https://positron.posit.co/) is a free editor from Posit, the company behind RStudio. It is built on the same foundation as [VS Code](../vscode/README.md), but designed for data science in both **R and Python**.

| Positron gives you | Like |
|---|---|
| A console that switches between R and Python | RStudio's console |
| A **Variables** pane listing your data and objects | RStudio's Environment pane |
| A data explorer for browsing and filtering data frames | `View()` in RStudio |
| A **Plots** pane | RStudio's Plots pane |
| VS Code's extensions, search and Git tools | VS Code |

**Should you switch?** If you use only R and like RStudio, there is no need. If you use R and Python, or want RStudio's panes with VS Code's flexibility, try Positron. Your scripts work the same in all three editors.

## Learn more

- [RStudio User Guide](https://docs.posit.co/ide/user/)
- [Positron documentation](https://positron.posit.co/)
- The [R guide](../r/README.md) on this site
