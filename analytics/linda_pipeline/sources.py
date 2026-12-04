"""Extract: one interface over a Supabase table export or the synthetic
generator.

A source is a folder holding one newline-delimited JSON file per table
(`<table>.ndjson`), with the same columns as the Supabase tables, including
`updated_at`. A Supabase export made with
`copy (select row_to_json(t) from <table> t) to stdout` per table (see
analytics/README.md) and the synthetic generator's output both have that
shape, so the rest of the pipeline cannot tell them apart. JSON keeps jsonb
and array columns intact, which CSV does not.
"""

from __future__ import annotations

import hashlib
import json
import subprocess
from dataclasses import dataclass
from pathlib import Path

from .config import REPO_ROOT

TABLES = ("wards", "users", "community_members", "assessments", "danger_sign_checks")

# Columns read from each table, with DuckDB types. Timestamps are read as text
# and cast in SQL (naive UTC). jsonb columns are kept as JSON. Columns that
# hold direct identifiers (users.name/phone, community_members.study_id/dob/
# gps) are deliberately NOT read: they never enter the warehouse.
RAW_COLUMNS: dict[str, dict[str, str]] = {
    "wards": {
        "id": "VARCHAR",
        "name": "VARCHAR",
        "sub_county": "VARCHAR",
        "county": "VARCHAR",
        "updated_at": "VARCHAR",
    },
    "users": {
        "id": "VARCHAR",
        "role": "VARCHAR",
        "ward_id": "VARCHAR",
        "created_at": "VARCHAR",
        "updated_at": "VARCHAR",
    },
    "community_members": {
        "id": "VARCHAR",
        "chp_id": "VARCHAR",
        "sex": "VARCHAR",
        "ward_id": "VARCHAR",
        "consent_at": "VARCHAR",
        "created_at": "VARCHAR",
        "updated_at": "VARCHAR",
    },
    "assessments": {
        "id": "VARCHAR",
        "member_id": "VARCHAR",
        "chp_id": "VARCHAR",
        "assessment_date": "VARCHAR",
        "instrument_version": "VARCHAR",
        "findrisc_score": "INTEGER",
        "cvd_risk_colour": "VARCHAR",
        "sbp": "DOUBLE",
        "dbp": "DOUBLE",
        "has_dm": "BOOLEAN",
        "is_smoker": "BOOLEAN",
        "bmi": "DOUBLE",
        "waist_cm": "DOUBLE",
        "age_at_assessment": "INTEGER",
        "combined_risk_level": "VARCHAR",
        "referral_made": "BOOLEAN",
        "referral_facility": "VARCHAR",
        "risk_factors": "JSON",
        "outcomes": "JSON",
        "next_followup_at": "VARCHAR",
        "created_at": "VARCHAR",
        "updated_at": "VARCHAR",
    },
    "danger_sign_checks": {
        "id": "VARCHAR",
        "member_id": "VARCHAR",
        "chp_id": "VARCHAR",
        "assessment_id": "VARCHAR",
        "check_date": "VARCHAR",
        "rules_version": "VARCHAR",
        "pregnancy_status": "VARCHAR",
        "sbp": "DOUBLE",
        "dbp": "DOUBLE",
        "glucose_value": "DOUBLE",
        "glucose_unit": "VARCHAR",
        "glucose_mmol": "DOUBLE",
        "signs": "VARCHAR[]",
        "level": "VARCHAR",
        "reasons": "VARCHAR[]",
        "referral_facility": "VARCHAR",
        "referral_outcome": "VARCHAR",
        "outcome_at": "VARCHAR",
        "created_at": "VARCHAR",
        "updated_at": "VARCHAR",
    },
}


def _duck_struct(cols: dict[str, str]) -> str:
    return "{" + ", ".join(f"'{k}': '{v}'" for k, v in cols.items()) + "}"


@dataclass
class ExportDirSource:
    """A folder of per-table files (a Supabase export, or synthetic output)."""

    path: Path

    def relation_sql(self, table: str) -> str:
        """A DuckDB table expression reading this table with typed columns."""
        cols = RAW_COLUMNS[table]
        nd = self.path / f"{table}.ndjson"
        if not nd.exists():
            raise FileNotFoundError(f"{table}: no {nd.name} in {self.path}")
        return f"read_json('{nd.as_posix()}', format='newline_delimited', columns={_duck_struct(cols)})"

    def cutoff(self) -> str | None:
        """Data cut-off time: the export time if the folder records it."""
        m = self.path / "manifest.json"
        if m.exists():
            return json.loads(m.read_text()).get("exported_at")
        return None


@dataclass
class SyntheticSource(ExportDirSource):
    """Runs the synthetic generator (npm run synth) into a cache folder."""

    seed: int = 20261205
    members: int = 3000
    months: int = 18
    clean: bool = False

    @classmethod
    def build(cls, cache_dir: Path, seed: int = 20261205, members: int = 3000, months: int = 18, clean: bool = False) -> "SyntheticSource":
        key = hashlib.sha256(f"{seed}-{members}-{months}-{clean}".encode()).hexdigest()[:12]
        # Absolute: the generator runs from the repo root, not the caller's cwd.
        out = (cache_dir / f"synthetic-{key}").resolve()
        if not (out / "manifest.json").exists():
            cmd = ["npm", "run", "-s", "synth", "--", "--seed", str(seed), "--members", str(members), "--months", str(months), "--out", str(out)]
            if clean:
                cmd.append("--clean")
            subprocess.run(cmd, cwd=REPO_ROOT, check=True, capture_output=True, text=True)
        return cls(path=out, seed=seed, members=members, months=months, clean=clean)

    def issues_path(self) -> Path:
        return self.path / "issues.ndjson"
