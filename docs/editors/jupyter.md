# Jupyter notebooks

A Jupyter notebook mixes code, results, charts and text in one document, organized in **cells**. You run cells one at a time and see the output right underneath. Notebooks are popular for exploring data, teaching and sharing an analysis with its results.

## Install and open

```bash
pip install jupyterlab          # inside your project's virtual environment
jupyter lab
```

JupyterLab opens in your web browser. Click **Python 3** under **Notebook** to create a new notebook (`.ipynb`).

You can also open notebooks directly in [VS Code](../vscode/README.md) (with the Jupyter extension) or [Positron](rstudio.md#positron), without starting JupyterLab.

## Cells

| Cell type | What it holds |
|---|---|
| **Code** | Python (or R, or Stata) code. Run it and the output appears below. |
| **Markdown** | Text, headings, lists and equations, written in [Markdown](../markdown/README.md) |

| Action | Shortcut |
|---|---|
| Run the cell and move to the next | ++shift+enter++ |
| Run the cell and stay | ++ctrl+enter++ |
| Add a cell below | ++esc++, then ++b++ |
| Change a cell to Markdown | ++esc++, then ++m++ |
| Delete a cell | ++esc++, then ++d++ ++d++ |

## The one rule: restart and run all

Cells can be run in any order, and the notebook remembers everything you ran, even code you have since deleted. That makes it easy to create a notebook that only works on your computer, today.

!!! warning "Before you trust or share a notebook"
    Choose **Kernel → Restart Kernel and Run All Cells**. If every cell runs from top to bottom without errors, the notebook is reproducible. Do this before every submission.

## Notebook or script?

| Use a notebook for | Use a script for |
|---|---|
| Exploring a new dataset | Cleaning data and running the final analysis |
| Teaching and step-by-step tutorials | Code you will rerun many times |
| Sharing results with code and charts in one file | Projects tracked in Git (scripts are much easier to compare between versions) |

A good middle ground is a Python script with `# %%` cell markers, which VS Code and Positron run like a notebook. The [Python template](../templates/python.md) uses them.

## Stata and R in Jupyter

Notebooks can run other languages through **kernels**.

| Language | How |
|---|---|
| R | In R, run `install.packages("IRkernel")` and then `IRkernel::installspec()`. An **R** option appears in JupyterLab. |
| Stata | Stata 17 and later include **pystata**, which runs Stata from Python. The `nbstata` package adds a Stata kernel: `pip install nbstata`, then `python -m nbstata.install`. |

## Share a notebook

- **GitHub** shows `.ipynb` files with their output, so others can read them without running anything.
- **Export:** **File → Save and Export Notebook As → HTML** gives a file anyone can open in a browser.
- **Quarto** turns notebooks into polished reports and websites. See the [Markdown guide](../markdown/README.md#where-markdown-goes-next).

## Google Colab

[Google Colab](https://colab.research.google.com/) runs Jupyter notebooks in your browser with nothing to install, and many packages already available. It is ideal for trying things out, or for a class where students have different computers. Your files live in Google Drive, so save important work and data somewhere permanent as well.

## Learn more

- [JupyterLab documentation](https://jupyterlab.readthedocs.io/)
- The [Python guide](../python/README.md) on this site
