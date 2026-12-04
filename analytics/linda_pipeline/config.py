"""Paths and the shared indicator definitions."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

ANALYTICS_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = ANALYTICS_DIR.parent
MODELS_DIR = ANALYTICS_DIR / "models"
DEFAULT_WAREHOUSE = ANALYTICS_DIR / "warehouse"
DEFINITIONS_PATH = REPO_ROOT / "src" / "indicators" / "definitions.json"
DATA_DICTIONARY_PATH = REPO_ROOT / "docs" / "analytics" / "data-dictionary.md"


@lru_cache(maxsize=1)
def definitions() -> dict:
    """src/indicators/definitions.json: the single source of indicator
    definitions shared with the app and /api/insights."""
    return json.loads(DEFINITIONS_PATH.read_text())


def template_vars(cutoff: str) -> dict[str, object]:
    """Values substituted into the SQL models as {{ name }}."""
    d = definitions()
    p = d["plausible"]
    return {
        "cutoff": cutoff,
        "small_cell_min": d["small_cell_min"],
        "bp_control_sbp_lt": d["bp_control"]["sbp_lt"],
        "bp_control_dbp_lt": d["bp_control"]["dbp_lt"],
        "sbp_min": p["sbp"][0],
        "sbp_max": p["sbp"][1],
        "dbp_min": p["dbp"][0],
        "dbp_max": p["dbp"][1],
        "glucose_min": p["glucose_mmol"][0],
        "glucose_max": p["glucose_mmol"][1],
        "waist_min": p["waist_cm"][0],
        "waist_max": p["waist_cm"][1],
        "bmi_min": p["bmi"][0],
        "bmi_max": p["bmi"][1],
        "duplicate_minutes": d["duplicate_visit_minutes"],
        "ltfu_grace_days": d["lost_to_followup_grace_days"],
        "bp_window_months": d["bp_control_window_months"],
        "mgdl_per_mmol": 18.0,
    }
