"""Transform: run the SQL models in registry order, with {{ var }} templating
from the shared definitions."""

from __future__ import annotations

import re

import duckdb

from .config import MODELS_DIR
from .registry import MODELS

_VAR = re.compile(r"\{\{\s*(\w+)\s*\}\}")


def render(sql: str, variables: dict[str, object]) -> str:
    def sub(m: re.Match) -> str:
        key = m.group(1)
        if key not in variables:
            raise KeyError(f"unknown template variable {key}")
        return str(variables[key])

    return _VAR.sub(sub, sql)


def run_models(con: duckdb.DuckDBPyConnection, variables: dict[str, object]) -> list[str]:
    for schema in ("staging", "intermediate", "marts"):
        con.execute(f"create schema if not exists {schema}")
    ran: list[str] = []
    for model in MODELS:
        sql = render((MODELS_DIR / model.sql_file).read_text(), variables)
        con.execute(sql)
        ran.append(model.table)
    return ran
