# Econ Toolkit

A Raycast extension for economics researchers and students, built from
[The Econ Toolkit](https://ethanbrownecon.github.io/econ-toolkit/).

## Add it to Raycast

You install the extension from this GitHub page. It is not in the Raycast Store. It currently works on **macOS only**.
You do not need to know how to code, and you do not need Stata, R or Python to use it.

### Before you start

1. Install [Raycast](https://raycast.com), open it and sign in.
2. Install [Node.js](https://nodejs.org) (version 22.14 or later).

### Install

1. Get the code. Either download it ([ZIP file](https://github.com/ethanbrownecon/econ-toolkit/archive/refs/heads/main.zip),
   then double-click to unzip) or, if you use Git, run:

   ```sh
   git clone https://github.com/ethanbrownecon/econ-toolkit.git
   ```

2. Open the **Terminal** app and go to the `raycast` folder. Type `cd `, with a space after it, drag the `raycast`
   folder from Finder onto the Terminal window, and press Return.

3. Install and add the extension:

   ```sh
   npm install
   npm run dev
   ```

4. Wait for `built extension successfully`. Open Raycast and type `Search Code Snippets`.

5. Go back to Terminal and press Control C. The extension stays in Raycast. Keep the folder on your computer.

### Choose your settings

In Raycast, open **Settings > Extensions > Econ Toolkit**:

- **Main Language:** Stata, R or Python. It is shown first and copied when you press Enter.
- **Default Format** (under Search Econ LaTeX): **equation environment**, for `.tex` files, unless you change it. Choose
  **$$ block** for Markdown, Quarto or Jupyter.

### Update

If you used Git, run `git pull` in the folder. If you used the ZIP file, download it again. Then run `npm install` and
`npm run dev` in the `raycast` folder, as above.

### If something goes wrong

| Problem | Fix |
| --- | --- |
| `command not found: npm` | Install Node.js, then close and reopen Terminal. |
| Errors that mention the Node version | Run `node --version`. It must be 22.14 or later. |
| `no such file or directory` or `Could not read package.json` | You are in the wrong folder. Repeat step 2. |
| The commands do not appear | Check that Raycast is open, then run `npm run dev` again. |

If you are still stuck, [open an issue](https://github.com/ethanbrownecon/econ-toolkit/issues).

## Commands

Press Enter to copy. Press ⌘ Enter to paste into the app you came from. Set your main language in the extension
preferences.

**Search Cheat Sheet.** Look up a task and copy the command in Stata, R or Python.

**Search Code Snippets.** 147 general tasks, from importing data to event studies, regression discontinuity, time
series and machine learning. Code uses placeholder names (`df`, `y`, `x1`, `d`, `z`, `id`, `year`, `g`) and no example
datasets.

**Search Packages.** Find a package by name or task and copy the install or load command. Type any other package name
to get its install command in all three languages.

**Search Econ LaTeX.** Paper and slide layouts to start a document, plus 120 complete expressions, not single symbols: Bellman and Euler equations, 2SLS, GMM,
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
