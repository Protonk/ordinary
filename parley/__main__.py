"""python3 -m parley [--proof | --json] [--verify receipt.json] [study.lisp ...]"""
import argparse
import json
from pathlib import Path
import subprocess
import sys

from .receipts import examine, read_receipts
from .report import describe
from .review import array
from .syntax import parse, show


def run(studies, receipt=None, quiet=False, verbose=False):
    """Separate mathematical evidence from the caller's decision to require it."""
    records, supports, ok = [], [], True
    if receipt is not None:
        array(receipt, len(studies))
    for k, study in enumerate(studies):
        data, record, passed = examine(study) if receipt is None else examine(study, receipt[k])
        records.append(record)
        supports.append(data)
        ok = ok and passed
    # Never print a partial set of instructions from a rejected receipt.
    if not quiet:
        for study, data, record in zip(studies, supports, records, strict=True):
            noun = "history" if data.size == 1 else "histories"
            print(f"\n{' · '.join(record['study'])} · {data.size} {noun}")
            if sum(r.operation[0] == "keep" for r in study.requests) > 1:
                print("Each keep request starts with the full past. Only questions in one request share a mark.")
            for req, answer in zip(study.requests, record["requests"], strict=True):
                print(show((req.mode, req.operation, *req.questions)))
                for line in describe(data, req, answer["evidence"], verbose):
                    print("  " + line)
                if answer["verdict"] == "unmet":
                    print("  " + ("UNMET" if req.mode == "ask" else "REFUSED"))
    return records, ok


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("files", nargs="*", type=Path, help="study files, default examples/reunion.lisp")
    display = cli.add_mutually_exclusive_group()
    display.add_argument("--proof", action="store_true", help="include lower-bound witnesses")
    display.add_argument("--json", action="store_true", help="emit reviewable evidence")
    cli.add_argument("--verify", type=Path, metavar="FILE", help="check evidence against the named studies")
    args = cli.parse_args()
    files = args.files or [Path(__file__).parent / "examples" / "reunion.lisp"]
    try:
        studies = [s for path in files for s in parse(path.read_text(encoding="utf-8"))]
        receipt = None
        if args.verify:
            receipt = read_receipts(args.verify.read_text(encoding="utf-8"))
        records, ok = run(studies, receipt, args.json, args.proof)
        if args.json:
            print(json.dumps(records, indent=2))
        return 0 if ok else 1
    except (OSError, ValueError, TypeError, IndexError, KeyError, AttributeError, ArithmeticError,
            RecursionError, subprocess.CalledProcessError) as error:
        print(f"parley could not complete the study. {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
