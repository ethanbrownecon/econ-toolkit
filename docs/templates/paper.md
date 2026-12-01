# LaTeX paper template

[:material-download: Download paper.tex](files/paper.tex){ .md-button .md-button--primary download }
[:material-download: Download references.bib](files/references.bib){ .md-button download }

A ready-to-fill outline of an empirical economics paper. It loads every package needed for regression tables from Stata's `esttab`, R's `etable` and Python's `pyfixest`, reads tables and figures straight from your project's `output/` folder, and formats citations in author-year style. It compiles as is, with your own tables in place of the example.

See [Write your first paper](../research/writing-a-paper.md) for what goes in each section, and the [Beamer slides template](slides.md) to present it.

## Where it goes

```text
my-project/
├── output/
│   ├── tables/wage_regs.tex       written by your code
│   └── figures/wage_educ.pdf      written by your code
└── paper/
    ├── paper.tex                  this template
    └── references.bib
```

Build the PDF from the `paper/` folder:

```bash
latexmk -pdf paper.tex
```

Or upload `paper/` and `output/` to [Overleaf](https://www.overleaf.com/), keeping the same folder structure, and click **Recompile**.

## The template

```latex title="paper/paper.tex"
--8<-- "paper.tex"
```

```bibtex title="paper/references.bib"
--8<-- "references.bib"
```

## What each part does

| Part | Why it is there |
|---|---|
| `booktabs`, `threeparttable`, `makecell`, `tabularx` | The packages regression tables from Stata, R and Python use. Without them, the paper does not compile. |
| `\graphicspath{{../output/figures/}}` | Tells LaTeX where figures live, so `\includegraphics{wage_educ.pdf}` is enough |
| `\input{../output/tables/wage_regs.tex}` | Pulls in the table your code wrote. Rerun the code and recompile, and the paper updates. |
| `natbib` with `authoryear` | Citations like (Card, 1999), the economics standard |
| `\label` and `\ref` | Number tables, figures and equations automatically, so "Table 1" is always right |
| Comments under each section | A checklist of what that section should contain. Delete them as you write. |

!!! warning "Label your variables before exporting tables"
    Variable names containing `_`, such as `ln_wage`, stop LaTeX with `! Missing $ inserted.` Give variables readable labels when you export. See [tables from your code](../research/writing-a-paper.md#export-a-table-with-readable-labels).
