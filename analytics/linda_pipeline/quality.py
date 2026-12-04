"""Data-quality tests on every model, declared in registry.py.

Each test is a query counting failing rows. Results go to dq.test_results and
the run's report. An `error` test failing fails the run; a `warn` test is
reported only. Bad source rows do not fail tests: staging moves them to
staging.quarantine with a reason, and the report counts them."""

from __future__ import annotations

from dataclasses import asdict, dataclass

import duckdb

from .registry import MODELS, Model, Test
from .transform import render


@dataclass
class TestResult:
    model: str
    test: str
    severity: str
    failures: int
    status: str  # pass | fail | warn


def _failing_sql(model: Model, test: Test) -> str:
    t, c, a = model.table, test.column, test.args
    if test.kind == "not_null":
        return f"select count(*) from {t} where {c} is null"
    if test.kind == "unique":
        return f"select count(*) from (select {c} from {t} where {c} is not null group by {c} having count(*) > 1)"
    if test.kind == "accepted_values":
        values = ", ".join(f"'{v}'" for v in a["values"])
        return f"select count(*) from {t} where {c} is not null and {c} not in ({values})"
    if test.kind == "range":
        return f"select count(*) from {t} where {c} is not null and ({c} < {a['min']} or {c} > {a['max']})"
    if test.kind == "relationships":
        to_table, to_col = a["to"].rsplit(".", 1)
        return f"select count(*) from {t} where {c} is not null and {c} not in (select {to_col} from {to_table})"
    if test.kind == "expression":
        return f"select count(*) from {t} where not ({a['sql']})"
    if test.kind == "freshness":
        # Fails (1) when the newest row is older than max_age_days at the cut-off.
        return (
            f"select case when max({c}) is null or max({c}) < timestamp '{{{{ cutoff }}}}' - interval {a['max_age_days']} day "
            f"then 1 else 0 end from {t}"
        )
    raise ValueError(f"unknown test kind {test.kind}")


def run_tests(con: duckdb.DuckDBPyConnection, variables: dict[str, object]) -> list[TestResult]:
    results: list[TestResult] = []
    for model in MODELS:
        for test in model.tests:
            failures = con.execute(render(_failing_sql(model, test), variables)).fetchone()[0]
            if failures == 0:
                status = "pass"
            else:
                status = "fail" if test.severity == "error" else "warn"
            results.append(TestResult(model.table, test.label(), test.severity, int(failures), status))
    con.execute("create schema if not exists dq")
    con.execute("create or replace table dq.test_results (model varchar, test varchar, severity varchar, failures bigint, status varchar)")
    if results:
        con.executemany("insert into dq.test_results values (?, ?, ?, ?, ?)", [tuple(asdict(r).values()) for r in results])
    return results


def quarantine_summary(con: duckdb.DuckDBPyConnection) -> dict[str, int]:
    rows = con.execute("select source_table || ':' || reason, count(*) from staging.quarantine group by 1 order by 1").fetchall()
    return {k: int(v) for k, v in rows}


def fix_summary(con: duckdb.DuckDBPyConnection) -> dict[str, int]:
    return {
        "bp_swapped_fixed": con.execute("select count(*) from staging.stg_assessments where bp_swapped_fixed").fetchone()[0],
        "waist_converted": con.execute("select count(*) from staging.stg_assessments where waist_converted").fetchone()[0],
        "glucose_unit_fixed": con.execute("select count(*) from staging.stg_danger_checks where glucose_unit_fixed").fetchone()[0],
        "bp_missing": con.execute("select count(*) from staging.stg_assessments where sbp is null").fetchone()[0],
    }
