# Econ Toolkit

A Raycast extension for economics researchers and students, built from
[The Econ Toolkit](https://ethanbrownecon.github.io/econ-toolkit/).

## Install

The extension is not in the Raycast Store yet, so you run it from this repository. It is built for macOS and needs
[Raycast](https://raycast.com) and [Node.js](https://nodejs.org) 22.14 or later.

```sh
git clone https://github.com/ethanbrownecon/econ-toolkit.git
cd econ-toolkit/raycast
npm install
npm run dev
```

Open Raycast and type "Search" to see the five commands. The extension stays installed after you stop the dev server
with Ctrl C. To update, run `git pull`, then `npm install` and `npm run dev` again.

You do not need Stata, R or Python to use the extension.

## Commands

Press Enter to copy. Press ⌘ Enter to paste into the app you came from. Set your main language in the extension
preferences.

**Search Cheat Sheet.** Look up a task and copy the command in Stata, R or Python.

**Search Code Snippets.** 147 general tasks, from importing data to event studies, regression discontinuity, time
series and machine learning. Code uses placeholder names (`df`, `y`, `x1`, `d`, `z`, `id`, `year`, `g`) and no example
datasets.

**Search Packages.** Find a package by name or task and copy the install or load command. Type any other package name
to get its install command in all three languages.

**Search Econ LaTeX.** 120 complete expressions, not single symbols: Bellman and Euler equations, 2SLS, GMM,
event studies, RDD, Nash equilibrium and more. Each has a rendered preview. Search by name or keyword and filter by
field. Paste as:

| Format | Use in |
| --- | --- |
| Raw | an existing math environment |
| `$$` block | Markdown, Quarto, R Markdown, Jupyter |
| `equation` environment | `.tex` files |
| `$ $` inline | running text |

Press Enter to copy in your default format, set in the command preferences. Other formats are in the action panel
(⌘K). Expressions need only `amsmath` and `amssymb`.

**Search JEL Codes.** Search the JEL classification by topic (`labor supply`) or code (`J22`) and copy it.

## Add or fix code

Snippets live in [`snippets/`](snippets), one Markdown file per topic:

````md
## Title
keywords: words to search by

```stata
...
```
```r
...
```
```python
...
```
````

### Add a LaTeX expression

LaTeX expressions are separate. Add a line to [`src/data/snippets.ts`](src/data/snippets.ts):

```ts
["id", "Title", "search keywords", r`LaTeX`],
```

Then run `npm test`. It renders every expression and, if `pdflatex` is installed, compiles them all.

Corrections and additions from any field are welcome.

### Cheat sheet and checks

The cheat sheet comes from [`../docs/reference/cheatsheet.md`](../docs/reference/cheatsheet.md). After editing either,
run `npm run sync`. `npm test` fails if you forget.

`npm run verify-snippets` runs every snippet on made-up data (needs Stata, R, Python and the packages used).
`npm run verify-packages` checks that every listed package still exists.

## JEL codes

The JEL classification system is maintained by the
[American Economic Association](https://www.aeaweb.org/econlit/jelCodes.php). Run `npm run update-jel` to refresh
the local copy.

## License

MIT for the extension's code. Website text is CC BY 4.0, as in the repository root. Neither license covers the JEL
classification.
