# z-Tree

[z-Tree](https://www.ztree.uzh.ch/) (Zurich Toolbox for Readymade Economic Experiments) has been the standard software for computerized lab experiments in economics since the late 1990s. Many university experimental labs run their sessions in it, so if you work with an experimental economist, you will probably meet it.

!!! info "z-Tree or oTree?"
    | | z-Tree | [oTree](otree.md) |
    |---|---|---|
    | Runs on | Windows computers on a lab network | Any web browser, in a lab, online or on phones |
    | Programming | A tree of stages built in a graphical editor, plus short programs | Python and HTML |
    | Cost | Free, after accepting the license | Free and open source |
    | Best for | Lab sessions in labs that already use it; huge library of existing experiments | New experiments, online studies, anything you want to share or extend |

    If your lab and advisor use z-Tree, learn z-Tree. Otherwise, oTree is easier to start with and runs anywhere.

## Get z-Tree

1. Read and accept the license on the [z-Tree website](https://www.ztree.uzh.ch/en.html) (**Licence and Download**). z-Tree is free for academic use, and you must cite Fischbacher (2007) in papers that use it.
2. Download the program files. There is no installer: z-Tree and z-Leaf are single programs you copy into a folder.
3. z-Tree runs on Windows. On a Mac, use a Windows virtual machine or your lab's computers.

## How z-Tree works

A z-Tree session has two kinds of program:

| Program | Who runs it | What it does |
|---|---|---|
| **z-Tree** | The experimenter, on one computer | Runs the experiment, controls the session and saves the data |
| **z-Leaf** | Each participant, on their own computer | Shows the screens and sends participants' choices to z-Tree |

You can test everything on one computer by opening several z-Leaf windows. Start them with different names, for example by creating shortcuts to `zleaf.exe /name Leaf1` and `zleaf.exe /name Leaf2`.

### The parts of a treatment

An experiment is a **treatment** file (`.ztt`), built in z-Tree's editor as a tree.

| Part | Meaning |
|---|---|
| **Background** | Settings for the whole treatment: number of subjects, groups and periods, and starting values |
| **Stage** | One step of the experiment, such as "Decision" or "Results". Each stage has an **active screen** (what participants see and do) and a **waiting screen** |
| **Table** | Where data live. The **subjects** table has one row per participant per period. The **globals** table has one row per period. |
| **Program** | A few lines of code that calculate variables, such as payoffs, in a table |
| **Box** and **item** | Screen layout: boxes hold text, input fields and buttons |

## Example: a public goods game

The structure below mirrors the [oTree example](otree.md): groups of three, 100 points each, contributions doubled and shared.

1. **Background.** Set the number of subjects (say 3), groups (1) and periods. Add a program on the **globals** table to define constants:

    ```text
    Endowment = 100;
    Multiplier = 2;
    ```

2. **Stage "Contribution".** In the active screen, add a standard box with a text item explaining the game and an **input item** for the variable `Contribution`, with minimum 0 and maximum 100. Add an OK button.

3. **Stage "Results".** Add a program on the **subjects** table, which runs once for each participant when the stage starts:

    ```text
    SumC = sum( same( Group ), Contribution );
    N = count( same( Group ) );
    Profit = Endowment - Contribution + Multiplier * SumC / N;
    ```

    `same( Group )` restricts `sum` and `count` to members of the participant's own group. `Profit` is z-Tree's built-in payoff variable. Then add output items that show `Contribution`, `SumC` and `Profit`.

4. **Test.** Start z-Tree, open three z-Leaf windows, and choose **Run → Start Treatment**.

!!! note "Build it in the editor"
    z-Tree treatments are not plain text files. You build the tree with the menus in z-Tree's editor and type programs into the program dialog. The z-Tree manual and tutorial walk through this example screen by screen.

## The data

After a session, z-Tree saves a file named by date and time, such as `251128_1430.xls`.

!!! warning "It is not really an Excel file"
    Despite the `.xls` extension, z-Tree's data file is **tab-separated text** that stacks several tables (subjects, globals and others) in one file. Do not open and resave it in Excel: tools that read z-Tree data can no longer open it afterward.

=== "Stata"

    ```stata
    ssc install ztree2stata
    ztree2stata subjects using "251128_1430.xls", clear    // keep the subjects table
    summarize Contribution Profit
    ```

    The file must be in Stata's current directory. Add `save` to store the table as a `.dta` file, or `treatment(2 4)` to import only some treatments.

=== "R"

    ```r
    library(zTree)                      # install.packages("zTree")
    data <- zTreeTables("251128_1430.xls", tables = c("globals", "subjects"))
    subjects <- data$subjects
    ```

=== "Python"

    No standard Python package reads z-Tree files. Convert the subjects table with Stata or R and save it as CSV, or read the file with `pd.read_csv(file, sep="\t", header=None)` and split the rows by the table name in the third column.

## Running a z-Tree session in the lab

- **Check the network.** z-Leafs find z-Tree through a shared folder or address that your lab sets up. Lab managers usually handle this.
- **Payment.** z-Tree shows each participant's total `Profit` at the end. Convert points to money at the rate you announced.
- **Payment file.** z-Tree also writes a `.pay` file with each participant's earnings, which makes paying people quick.
- **Online z-Tree.** *z-Tree unleashed* lets participants join a z-Tree session from home through a browser. See Duch, Grossmann and Lauer (2020).

## Learn more

- [z-Tree website](https://www.ztree.uzh.ch/en.html): license, manual, tutorial and example treatments
- Fischbacher (2007), "z-Tree: Zurich Toolbox for Ready-made Economic Experiments", *Experimental Economics*: the paper to cite
- Duch, Grossmann and Lauer (2020), "z-Tree unleashed: A novel client-integrating architecture for conducting z-Tree experiments over the Internet", *Journal of Behavioral and Experimental Finance*
