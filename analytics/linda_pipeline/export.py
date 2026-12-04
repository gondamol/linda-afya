"""Export marts for sharing, with small-cell suppression.

Any count below the shared minimum (definitions.json small_cell_min, the same
threshold /api/insights uses) is blanked, together with the medians and means
computed from it, before anything leaves the warehouse. Exports go to
<warehouse>/export/<mart>.parquet and .csv.

Limit: this is cell suppression only. A blanked cell can sometimes be worked
out from row and column totals (complementary disclosure). Publish totals at
a coarser level than the cells, or add complementary suppression, before any
public release.
"""

from __future__ import annotations

from pathlib import Path

import duckdb

from .config import definitions
from .registry import MODELS


def suppressed_select(table: str, columns: list[str], counts: list[str], suppress_with: dict[str, str], k: int) -> str:
    parts = []
    for c in columns:
        if c in counts:
            parts.append(f"case when {c} < {k} then null else {c} end as {c}")
        elif c in suppress_with:
            base = suppress_with[c]
            parts.append(f"case when {base} < {k} then null else {c} end as {c}")
        else:
            parts.append(c)
    return f"select {', '.join(parts)} from {table}"


def export_marts(con: duckdb.DuckDBPyConnection, warehouse: Path) -> list[Path]:
    k = definitions()["small_cell_min"]
    out_dir = warehouse / "export"
    out_dir.mkdir(parents=True, exist_ok=True)
    written: list[Path] = []
    for model in MODELS:
        if not model.exported:
            continue
        cols = [r[0] for r in con.execute(f"describe {model.table}").fetchall()]
        sql = suppressed_select(model.table, cols, model.counts, model.suppress_with, k)
        for ext, fmt in (("parquet", "parquet"), ("csv", "csv")):
            path = out_dir / f"{model.name}.{ext}"
            con.execute(f"copy ({sql} order by all) to '{path.as_posix()}' (format {fmt})")
            written.append(path)
    return written
