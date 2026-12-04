"""End-to-end tests of the pipeline on synthetic data (no credentials, no
network). Run with: npm run pipeline:test"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
from pathlib import Path

import duckdb
import pytest

from linda_pipeline.config import DATA_DICTIONARY_PATH, MODELS_DIR, REPO_ROOT, definitions
from linda_pipeline.docs import render_dictionary
from linda_pipeline.registry import FORBIDDEN_MART_COLUMNS, MODELS
from linda_pipeline.run import run
from linda_pipeline.sources import SyntheticSource


@pytest.fixture(scope="session")
def cache(tmp_path_factory) -> Path:
    return tmp_path_factory.mktemp("sources")


@pytest.fixture(scope="session")
def messy(cache) -> SyntheticSource:
    return SyntheticSource.build(cache, seed=3, members=1500)


@pytest.fixture(scope="session")
def messy_run(messy, tmp_path_factory):
    wh = tmp_path_factory.mktemp("wh_messy")
    return wh, run(messy, wh)


def connect(wh: Path) -> duckdb.DuckDBPyConnection:
    return duckdb.connect(str(wh / "linda.duckdb"), read_only=True)


def exports(wh: Path) -> dict[str, bytes]:
    return {p.name: p.read_bytes() for p in sorted((wh / "export").glob("*.csv"))}


def parquet_files(wh: Path) -> set[str]:
    return {p.relative_to(wh).as_posix() for p in (wh / "raw").rglob("*.parquet")}


# --------------------------------------------------------------------- quality


def test_every_error_level_quality_test_passes(messy_run):
    _, report = messy_run
    failed = [f"{t.model}: {t.test} ({t.failures})" for t in report.tests if t.status == "fail"]
    assert failed == []
    assert report.ok
    assert len(report.tests) >= 40


def test_quarantine_and_fixes_catch_the_planted_problems(messy, messy_run):
    wh, _ = messy_run
    issues = [json.loads(l) for l in messy.issues_path().read_text().splitlines()]
    con = connect(wh)
    present = {r[0] for r in con.execute("select id from raw.assessments union select id from raw.danger_sign_checks").fetchall()}
    quarantined = {r[0] for r in con.execute("select row_id from staging.quarantine").fetchall()}

    def flagged(sql: str) -> set[str]:
        return {r[0] for r in con.execute(sql).fetchall()}

    caught_by = {
        "duplicate_visit": quarantined,
        "impossible_bp": quarantined,
        "orphan_assessment": quarantined,
        "future_date": quarantined,
        "swapped_bp": quarantined | flagged("select assessment_id from staging.stg_assessments where bp_swapped_fixed"),
        "waist_in_inches": quarantined | flagged("select assessment_id from staging.stg_assessments where waist_converted"),
        "missing_bp": quarantined | flagged("select assessment_id from staging.stg_assessments where sbp is null"),
        "glucose_unit_mislabel": quarantined | flagged("select check_id from staging.stg_danger_checks where glucose_unit_fixed"),
    }
    for kind, caught in caught_by.items():
        rows = {i["row_id"] for i in issues if i["kind"] == kind and i["row_id"] in present}
        if not rows:
            continue
        recall = len(rows & caught) / len(rows)
        assert recall >= 0.95, f"{kind}: caught {len(rows & caught)} of {len(rows)}"

    # Precision: almost everything quarantined was planted.
    planted = {i["row_id"] for i in issues}
    unplanted = quarantined - planted
    assert len(unplanted) <= max(2, 0.02 * len(quarantined)), sorted(unplanted)[:5]


# --------------------------------------------------------- incremental loading


def test_running_twice_changes_nothing(messy, messy_run):
    wh, _ = messy_run
    files, out = parquet_files(wh), exports(wh)
    report = run(messy, wh)
    assert all(l.new_rows == 0 for l in report.loads)
    assert parquet_files(wh) == files
    assert exports(wh) == out


def test_incremental_loads_end_where_a_full_load_does(messy, messy_run, tmp_path):
    full_wh, _ = messy_run
    wh = tmp_path / "incremental"
    first = run(messy, wh, as_of="2025-06-01 00:00:00")
    second = run(messy, wh, as_of="2025-12-01 00:00:00")
    third = run(messy, wh)
    assert sum(l.new_rows for l in first.loads) > 0
    assert sum(l.new_rows for l in second.loads) > 0
    assert sum(l.new_rows for l in third.loads) > 0
    assert exports(wh) == exports(full_wh)


def test_raw_is_parquet_partitioned_by_month(messy_run):
    wh, _ = messy_run
    months = {p.parent.name for p in (wh / "raw" / "assessments").rglob("*.parquet")}
    assert len(months) >= 12
    assert all(re.fullmatch(r"month=\d{4}-\d{2}", m) for m in months)


# ------------------------------------------------------ one source of truth


def test_care_cascade_matches_the_app_computation(cache, tmp_path):
    seed, members = 5, 600
    clean = SyntheticSource.build(cache, seed=seed, members=members, clean=True)
    report = run(clean, tmp_path / "wh")
    assert report.ok
    ref = json.loads(
        subprocess.run(
            ["npm", "run", "-s", "synth:reference", "--", "--seed", str(seed), "--members", str(members), "--clean"],
            cwd=REPO_ROOT, check=True, capture_output=True, text=True,
        ).stdout
    )
    con = connect(tmp_path / "wh")
    got = con.execute(
        "select sum(screened), sum(referred), sum(linked), sum(treated), sum(controlled), "
        "sum(bp_controlled) / nullif(sum(on_bp_meds_measured), 0) from marts.fct_care_cascade"
    ).fetchone()
    assert list(got[:5]) == [ref["screened"], ref["referred"], ref["linked"], ref["treated"], ref["controlled"]]
    assert got[5] == pytest.approx(ref["bpControlRate"])


def test_models_take_thresholds_from_the_shared_definitions():
    bp = definitions()["bp_control"]
    for sql in MODELS_DIR.rglob("*.sql"):
        text = sql.read_text()
        assert str(bp["sbp_lt"]) not in text, f"{sql.name} hard-codes the BP threshold"
        assert not re.search(r"<\s*10\b", text), f"{sql.name} hard-codes the small-cell minimum"


# --------------------------------------------------------------------- privacy


def test_marts_hold_no_direct_identifiers(messy_run):
    wh, _ = messy_run
    con = connect(wh)
    for m in [m for m in MODELS if m.layer == "marts"]:
        cols = {r[0] for r in con.execute(f"describe {m.table}").fetchall()}
        assert not cols & FORBIDDEN_MART_COLUMNS, f"{m.table}: {cols & FORBIDDEN_MART_COLUMNS}"
    # Identifier columns were never loaded at all.
    raw_cols = {r[0] for r in con.execute("describe raw.community_members").fetchall()} | {
        r[0] for r in con.execute("describe raw.users").fetchall()
    }
    assert not raw_cols & {"study_id", "dob", "gps_lat", "gps_lng", "name", "phone", "pin_hash"}


def test_exports_suppress_small_cells(messy_run):
    wh, _ = messy_run
    k = definitions()["small_cell_min"]
    con = duckdb.connect()
    for m in [m for m in MODELS if m.exported]:
        path = (wh / "export" / f"{m.name}.parquet").as_posix()
        for c in m.counts:
            small = con.execute(f"select count(*) from '{path}' where {c} is not null and {c} < {k}").fetchone()[0]
            assert small == 0, f"{m.name}.{c} exports a cell below {k}"
        for derived, base in m.suppress_with.items():
            leaks = con.execute(f"select count(*) from '{path}' where {base} is null and {derived} is not null").fetchone()[0]
            assert leaks == 0, f"{m.name}.{derived} shown for a suppressed {base}"
    # Suppression actually bites at this size (cells by ward x month x sex x age).
    blanks = con.execute(f"select count(*) from '{(wh / 'export' / 'fct_care_cascade.parquet').as_posix()}' where screened is null").fetchone()[0]
    assert blanks > 0


# ------------------------------------------------------------------------ docs


def test_data_dictionary_is_up_to_date():
    assert DATA_DICTIONARY_PATH.read_text() == render_dictionary(), "run: npm run pipeline:docs"


def test_every_model_and_column_is_documented(messy_run):
    wh, _ = messy_run
    con = connect(wh)
    for m in MODELS:
        actual = {r[0] for r in con.execute(f"describe {m.table}").fetchall()}
        documented = {c.name for c in m.columns}
        missing = documented - actual
        assert not missing, f"{m.table} documents columns it does not have: {missing}"
        if m.layer == "marts":
            assert actual == documented, f"{m.table} undocumented: {actual - documented}"


def test_relative_cache_path_lands_where_the_pipeline_reads(tmp_path, monkeypatch):
    # Regression: the generator runs from the repo root, so a relative cache
    # folder must be resolved against the caller's working directory first.
    monkeypatch.chdir(tmp_path)
    src = SyntheticSource.build(Path("rel_cache"), seed=9, members=50)
    assert src.path.is_absolute()
    assert (tmp_path / "rel_cache").exists()
    assert (src.path / "wards.ndjson").exists()


def test_cli_runs_end_to_end(tmp_path, cache):
    # The one-command entry point CI uses.
    src = SyntheticSource.build(cache, seed=9, members=300)
    shutil.copytree(src.path, tmp_path / "export_dir")
    out = subprocess.run(
        ["uv", "run", "python", "-m", "linda_pipeline", "run", "--source", str(tmp_path / "export_dir"), "--warehouse", str(tmp_path / "wh")],
        cwd=REPO_ROOT / "analytics", capture_output=True, text=True,
    )
    assert out.returncode == 0, out.stderr
    assert (tmp_path / "wh" / "dq_report.md").exists()
    assert (tmp_path / "wh" / "export" / "fct_care_cascade.csv").exists()
