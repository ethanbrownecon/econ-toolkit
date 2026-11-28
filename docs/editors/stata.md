# Stata's Do-file Editor

Stata comes with everything you need to write and run code: the main window, the **Do-file Editor**, the **Data Editor** and the **Viewer**. You do not need another editor to work in Stata.

## The main window

| Window | What it does |
|---|---|
| **Command** | Type one command and press Enter. Good for quick checks, not for work you want to keep. |
| **Results** | Output appears here |
| **Variables** | Every variable in the dataset, with its label and type |
| **Properties** | Details of the selected variable or dataset |
| **Review** | Commands you have run. Click one to put it back in the Command window. |

## The Do-file Editor

Open it with the **Do-file Editor** button, from **Window → Do-file Editor**, or by typing:

```stata
doedit                              // a new, empty do-file
doedit "code/01_analysis.do"        // open an existing one
```

Write every command you want to keep in a do-file, save it, and run it from there. A do-file is a full record of your analysis. Start from the [do-file template](../templates/stata.md).

### Run code

| Action | Mac | Windows |
|---|---|---|
| Run the selected lines (or the whole file if nothing is selected) | ++cmd+shift+d++ | ++ctrl+d++ |
| Run quietly, without showing commands | ++cmd+shift+r++ | ++ctrl+r++ |
| Find and replace | ++cmd+f++ | ++ctrl+f++ |

The **Do** button in the toolbar also runs the file or selection.

!!! warning "Run blocks, not single lines, when you use locals"
    A `local` exists only while the code that created it is running. If you define `local controls "age educ"` and then run the next line on its own, `` `controls' `` is empty. Select the whole block, including the `local` line, and run it together.

### Helpful features

| Feature | How |
|---|---|
| **Syntax highlighting** | Commands, strings and comments get different colors automatically |
| **Autocomplete** | Start typing a variable or command name, then choose from the list (Stata 16 and later) |
| **Bookmarks** | Start a comment with `**#` to create a bookmark you can jump to from the navigation menu (Stata 17 and later) |
| **Code folding** | Click the small arrows in the margin to hide blocks such as loops and programs |
| **Long lines** | End a line with `///` to continue the command on the next line |
| **Several files** | Each do-file opens in its own tab |

## The Data Editor

```stata
browse                       // look at the data (read-only)
browse if wage > 30          // only some rows
edit                         // look and change values (avoid this)
```

!!! tip "Look, but do not edit by hand"
    Use `browse`, not `edit`. Changes typed into the Data Editor are not recorded in your do-file, so nobody, including you, can reproduce them. Make every change with a command.

## The Viewer: help files

```stata
help regress                 // the manual entry for a command
search difference in differences
```

Help files open in the Viewer. Every help file has an **Examples** section near the bottom, and a link to the full PDF manual at the top.

## Organize a project

**File → New → Project** creates a Stata project file (`.stpr`). The **Project Manager** lists all your do-files and datasets in one place, and opening the project sets Stata's working directory to the project folder.

Alternatively, set the folder at the top of your master do-file:

```stata
cd "~/projects/my-project"
pwd                          // check where Stata is looking
```

## Keep a log

```stata
log using "output/logs/analysis.log", replace text
* ... your analysis ...
log close
```

A log saves everything in the Results window to a file, so you can check results later without rerunning.

## Change the look

**Stata → Settings** or **Stata → Preferences** (Mac, depending on version) or **Edit → Preferences** (Windows) lets you change fonts, colors and window layout. In the Do-file Editor's own preferences you can set the tab width and turn line numbers on.

## Using another editor with Stata

Some people write do-files in [VS Code](../vscode/README.md) or Sublime Text, which have extensions for Stata syntax highlighting, and run them in Stata. Stata 17 and later also work in [Jupyter notebooks](jupyter.md#stata-and-r-in-jupyter). Either is optional: the Do-file Editor is all you need.

## Learn more

- The [Stata guide](../stata/README.md) on this site
- [Stata's own video tutorials](https://www.youtube.com/user/statacorp) on the interface and Do-file Editor
