# Beamer slides template

[:material-download: Download slides.tex](files/slides.tex){ .md-button .md-button--primary download }

Slides to present an empirical paper, made with LaTeX's Beamer class. They match the [paper template](paper.md): the same packages, the same `output/` folder, so the tables and figures in your talk are always the ones in your paper.

## Where it goes

Put `slides.tex` in your `paper/` folder, next to `paper.tex`, and build it:

```bash
latexmk -pdf slides.tex
```

In [Overleaf](https://www.overleaf.com/), upload it to the same project as your paper and set it as the main document when you want to compile the slides.

## What is in it

| Slide | Content |
|---|---|
| Title | Title, name, university, date |
| The question | The question, why it matters, what you do, the main result with its size |
| Data | Source, sample, key variables |
| Empirical strategy | The equation and why the comparison is believable |
| The raw relationship | A figure from `output/figures/` |
| Main results | The regression table from `output/tables/`, automatically shrunk to fit |
| Robustness | Points revealed one at a time |
| Conclusion | The answer, the main limitation, what next |
| Backup | Extra results for questions, after the last numbered slide |

## The template

```latex title="paper/slides.tex"
--8<-- "slides.tex"
```

## Useful Beamer features

| You want | Write |
|---|---|
| Widescreen slides | `\documentclass[aspectratio=169]{beamer}` (already set) |
| Reveal bullet points one at a time | `\item<1->`, `\item<2->`, and so on |
| Two columns | `\begin{columns} \column{0.5\textwidth} ... \column{0.5\textwidth} ... \end{columns}` |
| A table that is too big for a slide | Wrap it in `adjustbox`, as on the *Main results* slide |
| Handouts without the step-by-step reveals | `\documentclass[handout]{beamer}` |
| Speaker notes | `\note{...}` inside a frame |

## Tips for a good talk

- **About one slide per minute.** A 15-minute talk needs 12 to 15 slides.
- **State the main result early,** on the second or third slide, not at the end.
- **One idea per slide,** with a title that states it: "Union members earn 8% more", not "Results".
- **Few words.** The slides support what you say; they are not a script.
- **Highlight what matters in tables.** If you show a regression table, tell the audience which number to look at.
- **Practice out loud** at least twice, with a timer.

See also [Beamer slides](../research/latex.md#beamer-slides) in the LaTeX guide and [Write your first paper](../research/writing-a-paper.md#present-your-paper).
