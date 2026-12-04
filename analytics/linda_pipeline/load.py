"""Load: incremental, idempotent landing of source rows as Parquet.

Raw rows land in `<warehouse>/raw/<table>/month=YYYY-MM/` (month of
`updated_at`), one file per batch. Each run reads only source rows with
`updated_at` at or after the table's watermark, drops any (id, updated_at)
already landed, and writes the rest. The batch file is named by a hash of its
rows, so re-running the same load writes nothing new: running twice changes
nothing. A row edited later arrives as a new version; staging keeps the
latest version per id.
"""

from __future__ import annotations

import hashlib
from dataclasses import dataclass
from pathlib import Path

import duckdb

from .sources import RAW_COLUMNS, TABLES, ExportDirSource


@dataclass
class LoadResult:
    table: str
    new_rows: int
    watermark: str | None


def raw_glob(warehouse: Path, table: str) -> str:
    return (warehouse / "raw" / table / "*" / "*.parquet").as_posix()


def has_raw(warehouse: Path, table: str) -> bool:
    return any((warehouse / "raw" / table).glob("*/*.parquet"))


def ensure_meta(con: duckdb.DuckDBPyConnection) -> None:
    con.execute("create schema if not exists meta")
    con.execute("create table if not exists meta.load_state (tbl varchar primary key, watermark timestamp, loaded_rows bigint)")


def create_raw_views(con: duckdb.DuckDBPyConnection, warehouse: Path) -> None:
    """raw.<table> views over the landed Parquet (empty, typed, if none yet)."""
    con.execute("create schema if not exists raw")
    for table in TABLES:
        if has_raw(warehouse, table):
            con.execute(
                f"create or replace view raw.{table} as select * exclude (month) "
                f"from read_parquet('{raw_glob(warehouse, table)}', hive_partitioning = true, union_by_name = true)"
            )
        else:
            cols = ", ".join(
                f"{k} {'TIMESTAMP' if k == 'updated_at' else v}" for k, v in RAW_COLUMNS[table].items()
            )
            con.execute(f"create or replace table raw.{table} ({cols})")


def load_table(
    con: duckdb.DuckDBPyConnection,
    source: ExportDirSource,
    warehouse: Path,
    table: str,
    as_of: str | None = None,
) -> LoadResult:
    ensure_meta(con)
    row = con.execute("select watermark from meta.load_state where tbl = ?", [table]).fetchone()
    watermark = row[0] if row else None

    cols = list(RAW_COLUMNS[table])
    select_cols = ", ".join("updated_at::timestamp as updated_at" if c == "updated_at" else c for c in cols)
    where = []
    if watermark is not None:
        where.append(f"updated_at::timestamp >= timestamp '{watermark}'")
    if as_of is not None:
        where.append(f"updated_at::timestamp <= '{as_of}'::timestamp")
    where_sql = ("where " + " and ".join(where)) if where else ""
    con.execute(f"create or replace temp table _incoming as select {select_cols} from {source.relation_sql(table)} {where_sql}")

    if has_raw(warehouse, table):
        con.execute(
            f"delete from _incoming i using (select id, updated_at from read_parquet('{raw_glob(warehouse, table)}', hive_partitioning = true)) r "
            "where i.id = r.id and i.updated_at = r.updated_at"
        )
    # The same row twice in one source file (should not happen) lands once.
    con.execute("create or replace temp table _incoming as select distinct on (id, updated_at) * from _incoming")
    n = con.execute("select count(*) from _incoming").fetchone()[0]

    if n:
        keys = con.execute("select string_agg(id || '|' || updated_at::varchar, ',' order by id, updated_at) from _incoming").fetchone()[0]
        batch = hashlib.sha256(keys.encode()).hexdigest()[:16]
        out_dir = warehouse / "raw" / table
        out_dir.mkdir(parents=True, exist_ok=True)
        out = out_dir.as_posix()
        con.execute(
            f"copy (select *, strftime(updated_at, '%Y-%m') as month from _incoming) to '{out}' "
            f"(format parquet, partition_by (month), filename_pattern 'batch_{batch}_{{i}}', overwrite_or_ignore true)"
        )

    new_watermark = None
    if has_raw(warehouse, table):
        new_watermark, total = con.execute(
            f"select max(updated_at)::varchar, count(*) from read_parquet('{raw_glob(warehouse, table)}', hive_partitioning = true)"
        ).fetchone()
        con.execute(
            "insert or replace into meta.load_state values (?, ?::timestamp, ?)",
            [table, new_watermark, total],
        )
    con.execute("drop table if exists _incoming")
    return LoadResult(table=table, new_rows=n, watermark=new_watermark)


def load_all(
    con: duckdb.DuckDBPyConnection,
    source: ExportDirSource,
    warehouse: Path,
    as_of: str | None = None,
) -> list[LoadResult]:
    results = [load_table(con, source, warehouse, t, as_of) for t in TABLES]
    create_raw_views(con, warehouse)
    return results
