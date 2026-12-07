<div align="center">

<a href="https://ethanbrownecon.github.io/econ-toolkit/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/brand/logo-dark.svg">
    <img src="docs/assets/brand/logo.svg" alt="The Econ Toolkit" width="420">
  </picture>
</a>

<h3>Data, code and causal inference for economics students</h3>

<p>Stata · R · Python · LaTeX · Git · VS Code · SQL · Reproducible research</p>

[![Deploy](https://github.com/ethanbrownecon/econ-toolkit/actions/workflows/deploy.yml/badge.svg)](https://github.com/ethanbrownecon/econ-toolkit/actions/workflows/deploy.yml)
[![Website](https://img.shields.io/badge/website-live-0f766e?logo=materialformkdocs&logoColor=white)](https://ethanbrownecon.github.io/econ-toolkit/)
[![Built with Material for MkDocs](https://img.shields.io/badge/built%20with-Material%20for%20MkDocs-526cfe?logo=materialformkdocs&logoColor=white)](https://squidfunk.github.io/mkdocs-material/)
[![License: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-0f766e)](LICENSE)
[![License: MIT](https://img.shields.io/badge/code-MIT-0f766e)](LICENSE-CODE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-65a30d)](CONTRIBUTING.md)

**[Read the book](https://ethanbrownecon.github.io/econ-toolkit/)** ·
**[How to use it](https://ethanbrownecon.github.io/econ-toolkit/start/)** ·
**[Coming from Stata](https://ethanbrownecon.github.io/econ-toolkit/languages/from-stata/)** ·
**[Suggest a topic](https://github.com/ethanbrownecon/econ-toolkit/issues/new/choose)**

</div>

---

## About

Economics research runs on a stack of tools, not one language. You clean data in Stata or R, estimate models, write the paper in LaTeX and keep it all in Git. **The Econ Toolkit** explains each of those tools in plain English and connects them to the work economists do.

It is written for **undergraduates and new research assistants**. Every page is short, practical and meant to be copied from.

## What's inside

The site is organized like a book, in eight parts plus appendices.

| Part | What you get |
|---|---|
| **[I. Get started](https://ethanbrownecon.github.io/econ-toolkit/setup/)** | Choosing and setting up an editor (VS Code, RStudio, Positron, Stata's Do-file Editor, Jupyter), project templates, Git and GitHub, the command line and Markdown |
| **[II. Learn a language](https://ethanbrownecon.github.io/econ-toolkit/languages/stata/)** | Stata, R, Python and SQL, plus line-by-line translations from Stata, Excel and R |
| **[III. Data](https://ethanbrownecon.github.io/econ-toolkit/data/)** | Finding data for your question, datasets, APIs, web scraping and data visualization |
| **[IV. Econometrics](https://ethanbrownecon.github.io/econ-toolkit/econometrics/)** | OLS, logit, fixed effects, IV, difference-in-differences, synthetic control, regression discontinuity, matching and machine learning, in Stata, R and Python |
| **[V. Experiments](https://ethanbrownecon.github.io/econ-toolkit/experiments/)** | Design, power and randomization, oTree, z-Tree and surveys |
| **[VI. Research](https://ethanbrownecon.github.io/econ-toolkit/research/)** | Reading papers, finding papers, economics journals, writing your first paper, LaTeX and reproducible research |
| **[VII. Projects](https://ethanbrownecon.github.io/econ-toolkit/projects/)** | A wage regression, macro data from FRED, replications of Card and Krueger (1994), Hansen (2015), Cheng and Hoekstra (2013), LaLonde (1986) and Card (1995), your Spotify history, and home advantage in empty stadiums |
| **[VIII. Fields](https://ethanbrownecon.github.io/econ-toolkit/fields/)** | Sixteen fields of economics, each with big questions, data, well-known economists and a starter project |
| **[Appendices](https://ethanbrownecon.github.io/econ-toolkit/reference/cheatsheet/)** | Cheat sheet, economics dictionary and flashcards, econometrics glossary, JEL codes, economists and their ideas, recommended books, other resources and troubleshooting |

## Roadmap

- [x] Git & GitHub
- [x] LaTeX
- [x] Editors: VS Code, RStudio, Positron, Stata, Jupyter
- [x] Script templates (Stata, R, Python)
- [x] Coming from Stata, Excel and R
- [x] Other resources
- [x] Markdown
- [x] Command line basics
- [x] Beginner project: wages and education
- [x] Fun project: Spotify listening history
- [x] Datasets, APIs and web scraping
- [x] Fields of economics with starter projects
- [x] Write your first paper, with a LaTeX template
- [x] Stata
- [x] R for econometrics
- [x] Python for data work
- [x] SQL
- [x] Econometrics and causal inference
- [x] Data visualization
- [x] Machine learning
- [x] Reproducible research

## Raycast extension

Search the toolkit from anywhere on your Mac with [Raycast](https://raycast.com): Stata, R and Python code, a command
library, package install commands, economics LaTeX and JEL codes. You can also save and share your own snippets.

You install it from this repository, not the Raycast Store. With Raycast and [Node.js](https://nodejs.org) 22.14 or
later installed:

```bash
git clone https://github.com/ethanbrownecon/econ-toolkit.git
cd econ-toolkit/raycast
npm install
npm run dev
```

**[Step-by-step instructions](raycast/README.md#add-it-to-raycast)**, including how to install without Git.

## Run the site locally

```bash
git clone https://github.com/ethanbrownecon/econ-toolkit.git
cd econ-toolkit
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
mkdocs serve
```

Open <http://127.0.0.1:8000>. Pages reload as you edit files in `docs/`.

## Repository layout

```text
econ-toolkit/
├── docs/                 every page of the site, in Markdown
│   ├── assets/brand/     logo files
│   ├── templates/files/  downloadable Stata, R and Python templates
│   └── stylesheets/      site theme
├── raycast/              the Raycast extension
├── mkdocs.yml            site settings and navigation
└── .github/workflows/    builds and deploys the site on every push to main
```

## Contributing

Corrections, examples and topic ideas are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), then [open an issue](https://github.com/ethanbrownecon/econ-toolkit/issues/new/choose) or a pull request.

## License

- **Writing and images** are licensed under [Creative Commons Attribution 4.0 (CC BY 4.0)](LICENSE). You may share and adapt them for any purpose, including commercial use, as long as you give credit and link back to The Econ Toolkit.
- **Code**, including the templates in `docs/templates/files/`, the code examples on every page and the site configuration, is licensed under the [MIT License](LICENSE-CODE). You may use it in your own projects without credit.

## Acknowledgements

The "Coming from" pages follow the layout of Arthur Turrell's [Coding for Economists](https://aeturrell.github.io/coding-for-economists/). The site is built with [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/).
