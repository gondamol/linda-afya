"""python -m linda_pipeline run [--source synthetic|DIR] [--seed N] [--members N] [--as-of TS] [--warehouse DIR]
python -m linda_pipeline docs [--check]"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from .config import DATA_DICTIONARY_PATH, DEFAULT_WAREHOUSE
from .docs import render_dictionary
from .run import run
from .sources import ExportDirSource, SyntheticSource


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="linda_pipeline")
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("run", help="extract, load, transform, test and export")
    r.add_argument("--source", default="synthetic", help="'synthetic' or a folder of table exports")
    r.add_argument("--seed", type=int, default=20261205)
    r.add_argument("--members", type=int, default=3000)
    r.add_argument("--months", type=int, default=18)
    r.add_argument("--clean", action="store_true", help="synthetic data without planted problems")
    r.add_argument("--as-of", default=None, help="only rows on the server by this time (UTC)")
    r.add_argument("--warehouse", type=Path, default=DEFAULT_WAREHOUSE)
    d = sub.add_parser("docs", help="write the data dictionary")
    d.add_argument("--check", action="store_true", help="fail if the committed file is out of date")
    args = ap.parse_args(argv)
    if args.cmd == "run":
        args.warehouse = args.warehouse.resolve()

    if args.cmd == "docs":
        text = render_dictionary()
        if args.check:
            current = DATA_DICTIONARY_PATH.read_text() if DATA_DICTIONARY_PATH.exists() else ""
            if current != text:
                print(f"{DATA_DICTIONARY_PATH} is out of date: run npm run pipeline:docs", file=sys.stderr)
                return 1
            return 0
        DATA_DICTIONARY_PATH.parent.mkdir(parents=True, exist_ok=True)
        DATA_DICTIONARY_PATH.write_text(text)
        print(f"wrote {DATA_DICTIONARY_PATH}")
        return 0

    if args.source == "synthetic":
        source: ExportDirSource = SyntheticSource.build(
            args.warehouse / "_sources", seed=args.seed, members=args.members, months=args.months, clean=args.clean
        )
    else:
        source = ExportDirSource(Path(args.source))
    report = run(source, args.warehouse, as_of=args.as_of)
    print(report.to_markdown())
    print(f"report: {args.warehouse / 'dq_report.md'}; marts: {args.warehouse / 'export'}")
    return 0 if report.ok else 1


if __name__ == "__main__":
    sys.exit(main())
