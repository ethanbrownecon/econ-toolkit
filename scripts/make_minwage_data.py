"""
Build docs/projects/data/minwage.csv for docs/projects/replication-card-krueger.md.

Source: David Card's public files for Card and Krueger (1994), "Minimum Wages
and Employment: A Case Study of the Fast-Food Industry in New Jersey and
Pennsylvania", American Economic Review 84(4): 772-793.
https://davidcard.berkeley.edu/data_sets/njmin.zip

The output is in long format: one row per restaurant per survey wave.

Run from the repository root:
    python scripts/make_minwage_data.py
"""

import io
import urllib.request
import zipfile
from pathlib import Path

import pandas as pd

URL = "https://davidcard.berkeley.edu/data_sets/njmin.zip"
OUT = Path("docs/projects/data/minwage.csv")

COLUMNS = [
    "sheet", "chain", "co_owned", "state", "southj", "centralj", "northj", "pa1", "pa2", "shore",
    "ncalls", "empft", "emppt", "nmgrs", "wage_st", "inctime", "firstinc", "bonus", "pctaff",
    "meals", "open", "hrsopen", "psoda", "pfry", "pentree", "nregs", "nregs11",
    "type2", "status2", "date2", "ncalls2", "empft2", "emppt2", "nmgrs2", "wage_st2",
    "inctime2", "firstin2", "special2", "meals2", "open2r", "hrsopen2", "psoda2", "pfry2",
    "pentree2", "nregs2", "nregs112",
]

request = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(request) as response:
    archive = zipfile.ZipFile(io.BytesIO(response.read()))
raw = pd.read_csv(archive.open("public.dat"), sep=r"\s+", header=None,
                  names=COLUMNS, na_values=".")

chains = {1: "Burger King", 2: "KFC", 3: "Roy Rogers", 4: "Wendy's"}
# Two different restaurants share sheet number 407 in the original file, so
# number the restaurants 1 to 410 in file order instead.
common = pd.DataFrame({
    "store": range(1, len(raw) + 1),
    "state": raw["state"].map({1: "NJ", 0: "PA"}),
    "nj": raw["state"],
    "chain": raw["chain"].map(chains),
    "co_owned": raw["co_owned"],
})

before = common.assign(
    after=0, empft=raw["empft"], emppt=raw["emppt"], nmgrs=raw["nmgrs"],
    wage_st=raw["wage_st"], closed=0,
)
# Stores closed permanently at the second interview (status 3) count as zero
# employment, as in the paper. Temporary closures (2, 4, 5) and the refusal
# (0) stay missing.
closed = (raw["status2"] == 3).astype(int)
after = common.assign(
    after=1,
    empft=raw["empft2"].where(closed == 0, 0),
    emppt=raw["emppt2"].where(closed == 0, 0),
    nmgrs=raw["nmgrs2"].where(closed == 0, 0),
    wage_st=raw["wage_st2"],
    closed=closed,
)

long = pd.concat([before, after]).sort_values(["store", "after"])
long.to_csv(OUT, index=False)
print(f"Wrote {len(long)} rows to {OUT}")
