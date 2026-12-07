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

**Search Command Library.** Nearly 500 common commands for Stata, R and Python. Choose a language at the top right,
then search by command or task. Each has a plain description, a working example and a link to the full documentation
(⌘O). Short forms are shown beside the name, so searching `qui` or `reg` finds `quietly` and `regress`.
**Compare Languages** shows the same task side by side.

**Search Code Snippets.** 147 general tasks, from importing data to event studies, regression discontinuity, time
series and machine learning. Code uses placeholder names (`df`, `y`, `x1`, `d`, `z`, `id`, `year`, `g`) and no example
datasets.

**Search Packages.** Find a package by name or task. Each shows what it is for, how to install and load it, and links
to its documentation (⌘O opens the first). Type any other package name to get its install command in all three
languages. To keep a package that is not listed, press ⌘N (**Add to My Packages**): give its name, and optionally its
commands and a documentation link. ⌘E edits it and Control X deletes it.

**Search Econ LaTeX.** Paper and slide layouts to start a document, plus 120 complete expressions: Bellman and Euler equations, 2SLS, GMM,
event studies, RDD, Nash equilibrium and more. Each has a rendered preview. Search by name or keyword and filter by
field.

It also holds 279 pieces of everyday math notation: Greek letters, operators, preference and set relations, arrows,
calculus, linear algebra, probability, accents, brackets, fonts, matrices and spacing. Search by name (`weakly
preferred`) or by command (`succsim`). Enter copies a symbol as raw LaTeX, ready to drop into math you are already
typing; the formats below are under ⌘K.

For expressions, paste as:

| Format | Use in |
| --- | --- |
| Raw | an existing math environment |
| `$$` block | Markdown, Quarto, R Markdown, Jupyter |
| `equation` environment | `.tex` files |
| `$ $` inline | running text |

Press Enter to copy in your default format, set in the command preferences. Other formats are in the action panel
(⌘K). Expressions need only `amsmath` and `amssymb`.

**Search JEL Codes.** Search the JEL classification by topic (`labor supply`) or code (`J22`) and copy it.

**My Snippets.** Keep your own code and LaTeX. See [below](#add-your-own-code).

## Make any block your own

In **Search Econ LaTeX**, **Search Code Snippets**, **Search Command Library** and **Search Packages** you can change a built-in block to match
how you write.

1. Highlight an entry and press ⌘E, or open the action panel (⌘K) and choose **Customize**, for example **Customize
   Layout** or **Customize R**.
2. Edit the text and press ⌘ Enter to save.

The entry is marked *(custom)* and your version is what gets copied. For a LaTeX formula you edit the formula only; the
`equation` or `$` wrapper is still added when you copy. **Restore Default** (⌘⇧R, or ⌘K) brings back the original. Your
versions stay on your computer and are kept when you update, even if the built-in text changes.

## Add your own code

You do not need to edit any files.

1. Open Raycast and run **My Snippets**.
2. Press Enter (or ⌘N once you have snippets). Give a title, choose Stata, R, Python or LaTeX, add keywords and paste
   your code.
3. Press ⌘ Enter to save.

Press Enter on a snippet to copy it. ⌘E edits it and Control X deletes it. LaTeX is copied exactly as you saved it, so
include `\begin{equation}` if you want it.

Your snippets stay on your computer, in Raycast's storage for this extension. Updating the extension keeps them.
Removing the extension from Raycast deletes them, so keep a copy of anything important.

**Share with everyone.** Open the action panel (⌘K) and choose **Share on GitHub**. A pre-filled issue opens in your
browser. It is public, and it is posted only when you submit it. You need a GitHub account. Shared snippets are reviewed
before they are added to the extension.

## Add or fix the built-in code

This changes the library that ships with the extension. Snippets live in [`snippets/`](snippets), one Markdown file per topic:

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

A new file must start with a `# Topic Name` line. After editing, run `npm run sync` and then `npm run dev`. **Without
`npm run sync` your changes do not appear.**

### Add a LaTeX expression

LaTeX expressions are separate. Single symbols are in [`src/data/symbols.ts`](src/data/symbols.ts). For an expression, add
a line to [`src/data/snippets.ts`](src/data/snippets.ts):

```ts
["id", "Title", "search keywords", r`LaTeX`],
```

Then run `npm test`. It renders every expression and, if `pdflatex` is installed, compiles them all.

Corrections and additions from any field are welcome.

### Add a command to the reference

The command reference lives in [`commands/`](commands), one Markdown file per language:

````md
## Topic
### name of the command
One or two plain sentences on what it does.
alias: short forms, separated by commas
ref: package::topic
keywords: extra words to search by

```r
...
```
note: A pitfall worth knowing.
````

`ref:` says where the full documentation is: a web address, or a Stata help topic (optional when it is the name),
`package::topic` for R, or a dotted name such as `pandas.merge` for Python. Then run `npm run sync`.
`npm run verify-commands` runs the examples and `npm run verify-links` opens every documentation link.

After adding a package to [`src/data/packages.ts`](src/data/packages.ts), run `npm run update-package-docs`.

### Command library and checks

**Compare Languages** comes from the website's cheat sheet,
[`../docs/reference/cheatsheet.md`](../docs/reference/cheatsheet.md). After editing it, run `npm run sync`. `npm test`
fails if you forget to sync the command library or the snippets.

`npm run verify-snippets` runs every snippet on made-up data (needs Stata, R, Python and the packages used).
`npm run verify-packages` checks that every listed package still exists.

## JEL codes

The JEL classification system is maintained by the
[American Economic Association](https://www.aeaweb.org/econlit/jelCodes.php). Run `npm run update-jel` to refresh
the local copy.

## License

MIT for the extension's code. Website text is CC BY 4.0, as in the repository root. Neither license covers the JEL
classification.
