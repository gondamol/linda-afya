"""One pipeline run: extract → load (incremental) → transform → test → export."""

from __future__ import annotations

import json
from dataclasses import asdict, dataclass
from pathlib import Path

import duckdb

from .config import definitions, template_vars
from .export import export_marts
from .load import LoadResult, load_all
from .quality import TestResult, fix_summary, quarantine_summary, run_tests
from .sources import ExportDirSource
from .transform import run_models


@dataclass
class RunReport:
    cutoff: str
    loads: list[LoadResult]
    tests: list[TestResult]
    quarantine: dict[str, int]
    fixes: dict[str, int]
    exports: list[str]

    @property
    def ok(self) -> bool:
        return all(t.status != "fail" for t in self.tests)

    def to_json(self) -> dict:
        return {
            "cutoff": self.cutoff,
            "indicators_version": definitions()["version"],
            "ok": self.ok,
            "loads": [asdict(l) for l in self.loads],
            "tests": [asdict(t) for t in self.tests],
            "quarantine": self.quarantine,
            "fixes": self.fixes,
            "exports": self.exports,
        }

    def to_markdown(self) -> str:
        passed = sum(t.status == "pass" for t in self.tests)
        warned = [t for t in self.tests if t.status == "warn"]
        failed = [t for t in self.tests if t.status == "fail"]
        lines = [
            "# Pipeline data-quality report",
            "",
            f"Data cut-off: {self.cutoff}. Synthetic data unless stated otherwise.",
            "",
            f"**Tests:** {passed} passed, {len(warned)} warnings, {len(failed)} failed (of {len(self.tests)}).",
            "",
            "| Loaded | New rows | Watermark |",
            "|---|---|---|",
            *[f"| {l.table} | {l.new_rows} | {l.watermark or '-'} |" for l in self.loads],
            "",
            "| Quarantined (kept out, with reason) | Rows |",
            "|---|---|",
            *[f"| {k} | {v} |" for k, v in self.quarantine.items()],
            "",
            "| Fixed and flagged (kept) | Rows |",
            "|---|---|",
            *[f"| {k} | {v} |" for k, v in self.fixes.items()],
        ]
        if warned or failed:
            lines += ["", "| Test | Severity | Failing rows |", "|---|---|---|"]
            lines += [f"| {t.model}: {t.test} | {t.severity} | {t.failures} |" for t in failed + warned]
        return "\n".join(lines) + "\n"


def run(source: ExportDirSource, warehouse: Path, as_of: str | None = None) -> RunReport:
    warehouse.mkdir(parents=True, exist_ok=True)
    con = duckdb.connect(str(warehouse / "linda.duckdb"))
    try:
        con.execute("set TimeZone = 'UTC'")
        loads = load_all(con, source, warehouse, as_of=as_of)
        cutoff = as_of or source.cutoff()
        if cutoff is None:
            # No recorded export time: use the newest row on the server.
            cutoff = max((l.watermark for l in loads if l.watermark), default="1970-01-01")
        variables = template_vars(str(cutoff).replace("T", " ").replace("Z", ""))
        run_models(con, variables)
        tests = run_tests(con, variables)
        report = RunReport(
            cutoff=str(variables["cutoff"]),
            loads=loads,
            tests=tests,
            quarantine=quarantine_summary(con),
            fixes=fix_summary(con),
            exports=[p.relative_to(warehouse).as_posix() for p in export_marts(con, warehouse)],
        )
    finally:
        con.close()
    (warehouse / "dq_report.json").write_text(json.dumps(report.to_json(), indent=2, default=str) + "\n")
    (warehouse / "dq_report.md").write_text(report.to_markdown())
    return report
