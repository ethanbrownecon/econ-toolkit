# Command translator

Know how to do something in one language but not another? Search for a command or a task, such as `merge`, `reshape`, `VLOOKUP` or "regression", and see it in Stata, R and Python side by side.

<div id="tr-app" class="tr" data-src="../translator-data.json">
  <div class="tr-controls">
    <input type="search" data-tr="q" placeholder="Search: merge, collapse, group_by, VLOOKUP, regression…" aria-label="Search commands">
    <select data-tr="source" aria-label="Translation table">
      <option value="all">All tables</option>
      <option value="from-stata">Stata to R and Python</option>
      <option value="from-excel">Excel to Stata, R and Python</option>
      <option value="from-r">R to Python</option>
    </select>
  </div>
  <p class="tr-count" data-tr="count">Loading…</p>
  <div class="md-typeset__table">
    <table class="tr-table">
      <thead><tr><th>Task</th><th>Stata</th><th>R</th><th>Python</th></tr></thead>
      <tbody data-tr="body"></tbody>
    </table>
  </div>
</div>

The translations come from the [switching languages](../languages/switching.md) chapter, where each one is explained in context. In the commands, `x`, `y`, `id`, `year` and `df` stand for your own variable and data names. A dash means that table does not cover that language.
