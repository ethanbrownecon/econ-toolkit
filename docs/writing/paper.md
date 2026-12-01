# Write your first paper

An empirical economics paper follows a predictable structure, and readers expect it. This guide takes you from a question to a finished paper: finding a question, reading the literature, structuring the paper, getting tables and figures from your code into LaTeX, citing sources and writing clearly.

!!! info "What you need"
    A project folder set up from a [template](../templates/index.md), and the [paper template](../templates/paper.md) for LaTeX. New to LaTeX? Read the [LaTeX guide](../latex/README.md) first, or write in [Overleaf](https://www.overleaf.com/), which needs no installation.

## 1. Find a question

A good undergraduate question is **specific**, **answerable with data you can get**, and **interesting to someone besides you**.

| Weak | Better |
|---|---|
| "What affects wages?" | "How much did the 2019 minimum wage increase in my state change teen employment?" |
| "Is college worth it?" | "Do graduates of public and private colleges with similar admission rates earn different amounts?" |

Ask yourself three questions before you commit:

1. **What is the data?** Can you download it this week? See the [datasets](../data/datasets.md) page.
2. **What is the comparison?** What group or period shows what would have happened otherwise? See [which method to use](../econometrics/index.md#which-method-should-i-use).
3. **What would surprise you?** If every possible result is boring, pick another question.

The [fields pages](../fields/index.md) each list starter projects and ideas.

## 2. Read the literature

| Where | What you find |
|---|---|
| [Google Scholar](https://scholar.google.com/) | Almost every paper. Click **Cited by** to find newer work on the same question. |
| [NBER Working Papers](https://www.nber.org/papers) | Recent research, often years before it is published |
| [SSRN](https://papers.ssrn.com/) and [RePEc / IDEAS](https://ideas.repec.org/) | More working papers |
| [Journal of Economic Perspectives](https://www.aeaweb.org/journals/jep) | Readable, free surveys of a field. Start here when a topic is new to you. |
| [EconLit](https://www.aeaweb.org/econlit/) | The economics database, usually available through your library |

!!! tip "How to read a paper quickly"
    Read the **abstract**, the **introduction**, the **main table** and the **conclusion**, in that order. You will understand most of the paper. Read the rest only for papers closest to yours.

Keep notes as you go: the question, data, method and main result of each paper, in a sentence each. They become your literature section. For more, see [how to read an economics paper](../research/reading-papers.md) (with a note template) and [find papers and manage your reading](../research/finding-papers.md).

## 3. The structure of an empirical paper

| Section | What goes in it | Rough length |
|---|---|---|
| **Abstract** | Question, data, method, main result with its size, why it matters. Add two to four [JEL codes](../research/jel-codes.md) below it. | 100 words |
| **Introduction** | The whole paper in miniature (see below) | 2–3 pages |
| **Background** | Institutions, the policy, key previous studies | 1–2 pages |
| **Data** | Source, sample, variable definitions, what you dropped and why, summary statistics | 1–2 pages |
| **Empirical strategy** | The equation you estimate, and why it gives the effect you want | 1–2 pages |
| **Results** | Main table and figure, interpreted in words | 2–4 pages |
| **Robustness** | Other specifications, samples and methods | 1–2 pages |
| **Conclusion** | The answer, its limits, what comes next | 1 page |

### The introduction

The introduction matters most: many readers stop there. Keith Head's [introduction formula](https://blogs.ubc.ca/khead/research/research-advice/formula) is a reliable outline:

1. **Hook:** why should anyone care about this topic?
2. **Question:** the specific question you answer.
3. **Antecedents:** what earlier papers found, briefly.
4. **Value added:** what you do that they did not, and your main results, **with numbers**.
5. **Roadmap:** one sentence on how the paper is organized.

Write the introduction last, once you know what you found. Then rewrite it.

## 4. Tables and figures straight from your code

Never copy numbers by hand. Have your code write each table and figure to `output/`, and have LaTeX read them. When your data or code changes, rerun the code and recompile: the paper updates itself.

```text
my-project/
├── code/            makes the tables and figures
├── output/
│   ├── tables/      wage_regs.tex
│   └── figures/     wage_educ.pdf
└── paper/
    ├── paper.tex    \input{../output/tables/wage_regs.tex}
    └── references.bib
```

### Export a table, with readable labels

Give variables readable labels when you export. Besides looking better, this avoids a common error: LaTeX treats `_` as a special character, so a variable called `ln_wage` in a table stops the paper compiling with `! Missing $ inserted.`

=== "Stata"

    ```stata
    label variable ln_wage "Log wage"
    label variable educ "Years of education"

    eststo clear
    eststo: regress ln_wage educ, vce(robust)
    eststo: regress ln_wage educ age, vce(robust)
    esttab using "output/tables/wage_regs.tex", replace se label booktabs
    ```

=== "R"

    ```r
    library(fixest)

    m1 <- feols(ln_wage ~ educ, data = df, vcov = "hetero")
    m2 <- feols(ln_wage ~ educ + age, data = df, vcov = "hetero")
    etable(m1, m2, tex = TRUE, file = "output/tables/wage_regs.tex", replace = TRUE,
           dict = c(ln_wage = "Log wage", educ = "Years of education", age = "Age"))
    ```

=== "Python"

    ```python
    import pyfixest as pf

    m1 = pf.feols("ln_wage ~ educ", data=df, vcov="hetero")
    m2 = pf.feols("ln_wage ~ educ + age", data=df, vcov="hetero")
    labels = {"ln_wage": "Log wage", "educ": "Years of education", "age": "Age"}
    with open("output/tables/wage_regs.tex", "w") as f:
        f.write(pf.etable([m1, m2], type="tex", labels=labels))
    ```

Each of these writes only the table itself. The [paper template](../templates/paper.md) wraps it with a caption, a label and notes, and already loads the LaTeX packages all three tools need.

### Save figures as PDF

Save figures as PDF for LaTeX (they stay sharp at any size): `graph export "output/figures/wage_educ.pdf"` in Stata, `ggsave("output/figures/wage_educ.pdf")` in R, `fig.savefig("output/figures/wage_educ.pdf")` in Python. See [data visualization](../data-viz/README.md#export-for-papers-and-slides).

### Make tables readable

- Report the **coefficient and standard error**, the number of observations, and which controls and fixed effects are included.
- Use 2 or 3 decimal places, not 7.
- Put a **notes** line under every table: what the outcome is, what the standard errors are, and the data source.
- Number tables and figures, and refer to each one in the text before it appears.

## 5. Cite your sources

LaTeX handles citations with a **BibTeX** file of references. Google Scholar, journal websites and reference managers all export BibTeX entries: copy them into `references.bib`.

| You write | You get |
|---|---|
| `\citet{card1999}` | Card (1999) |
| `\citep{card1999}` | (Card, 1999) |
| `\citep[p.~12]{card1999}` | (Card, 1999, p. 12) |

[Zotero](https://www.zotero.org/), a free reference manager, saves papers from your browser in one click. With the [Better BibTeX](https://retorque.re/zotero-better-bibtex/) add-on, it keeps `references.bib` up to date automatically.

## 6. Write clearly

- **Interpret magnitudes, not just significance.** "One more year of school raises wages by 9 percent" tells the reader something. "The coefficient is significant" does not.
- **Be honest about causality.** If your design does not identify a causal effect, say "is associated with", not "causes".
- **Short sentences, active voice.** "I estimate", not "it is estimated".
- **One idea per paragraph,** stated in its first sentence.
- **Define every variable and abbreviation** the first time you use it.
- **Cut.** Most first drafts are a third too long.

## 7. Before you submit

- [ ] The abstract states the result with a number
- [ ] The introduction follows the formula and ends with a roadmap
- [ ] Every table and figure is referred to in the text, numbered and has notes
- [ ] Every number in the text matches the tables (they come from the same code)
- [ ] Every citation appears in the references, and every reference is cited
- [ ] Your code runs from raw data to every table and figure with one command (see [reproducible research](../reproducible-research/README.md))
- [ ] A friend has read it and could explain your main result back to you

## Present your paper

Turn the paper into slides with the [Beamer slides template](../templates/slides.md), which reads the same tables and figures as your paper. See also [Beamer slides](../latex/README.md#beamer-slides) in the LaTeX guide. A good talk covers the question, why it matters, the data and design, one main result, and one robustness check, in about one slide per minute.

## Learn more

- Keith Head, [The Introduction Formula](https://blogs.ubc.ca/khead/research/research-advice/formula)
- John Cochrane, [Writing Tips for Ph.D. Students](https://www.johnhcochrane.com/research-all/writing-tips-for-phd-studentsnbsp)
- Deirdre McCloskey, *Economical Writing*: a short classic on writing economics well
