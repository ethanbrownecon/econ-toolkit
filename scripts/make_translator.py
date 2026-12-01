"""
Build docs/reference/translator-data.json for docs/reference/translator.md.

Reads the translation tables on the three "Switching languages" pages
(from Stata, from Excel and from R), merges the language tabs, and writes one
row per task with its Stata, R, and Python versions. On the Excel page, the task is the Excel action.

Run from the repository root after editing any of those pages:
    python scripts/make_translator.py
"""

import json
import re
from pathlib import Path

PAGES = {
    "from-stata": Path("docs/languages/from-stata.md"),
    "from-excel": Path("docs/languages/from-excel.md"),
    "from-r": Path("docs/languages/from-r.md"),
}
OUT = Path("docs/reference/translator-data.json")
LANGS = {"stata": "stata", "r": "r", "python": "python"}


def split_row(line):
    """Split a Markdown table row on unescaped pipes."""
    cells = re.split(r"(?<!\\)\|", line.strip().strip("|"))
    return [c.strip().replace("\\|", "|") for c in cells]


def to_html(cell):
    cell = cell.replace("&", "&amp;").replace("<br>", "\x00").replace("<", "&lt;").replace(">", "&gt;")
    cell = cell.replace("\x00", "<br>")
    cell = re.sub(r"`([^`]+)`", r"<code>\1</code>", cell)
    cell = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", cell)
    cell = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", cell)
    return cell


rows = {}
order = []
for page, path in PAGES.items():
    section = ""
    lines = path.read_text().splitlines()
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("## "):
            section = line[3:].strip()
        stripped = line.strip()
        if stripped.startswith("|") and i + 1 < len(lines) and re.match(r"^\s*\|[\s:|-]+\|\s*$", lines[i + 1]):
            header = [h.lower() for h in split_row(stripped)]
            i += 2
            while i < len(lines) and lines[i].strip().startswith("|"):
                cells = split_row(lines[i])
                if len(cells) == len(header):
                    task = cells[0]
                    key = (page, section, re.sub(r"`", "", task))
                    if key not in rows:
                        rows[key] = {"task": to_html(task), "section": section, "page": page}
                        order.append(key)
                    for name, value in zip(header[1:], cells[1:]):
                        if name in LANGS and value:
                            rows[key][LANGS[name]] = to_html(value)
                i += 1
            continue
        i += 1

data = [rows[k] for k in order if sum(l in rows[k] for l in LANGS) >= 2]
OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1))
print(f"Wrote {len(data)} translations to {OUT}")
