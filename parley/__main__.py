"""python3 -m parley [--proof | --json] [--verify receipt.json] [study.lisp ...]"""
import argparse
import json
from pathlib import Path
import subprocess
import sys

from .material import load
from .report import describe
from .review import ensure, review
from .semantics import solve
from .syntax import parse, show


def run(studies, receipt=None, quiet=False, verbose=False):
    """Separate mathematical evidence from the caller's decision to require it."""
    records, ok = [], True
    if receipt is not None:
        ensure(isinstance(receipt, list) and len(receipt) == len(studies), "different studies")
    for k, study in enumerate(studies):
        binding = [study.name, study.family, study.record, study.weights, study.apparatus, *map(show,study.conditions)]
        if receipt is not None:
            ensure(receipt[k]["study"] == binding, "study changed")
            prior = receipt[k]["requests"]
            ensure(len(prior) == len(study.requests), "request count changed")
        data = load(study.family, study.record, study.apparatus).restrict(study.conditions)
        if not quiet:
            print(f"\n{' · '.join(binding)} · {len(data.paths)} histories")
        answers = []
        for i, req in enumerate(study.requests):
            # A changed ask/require policy can review the very same evidence.
            mode = "design" if req.mode == "design" else "check"
            claim = show((mode, req.operation, *req.questions))
            if receipt is None:
                evidence = solve(data, req)
            else:
                ensure(prior[i]["claim"] == claim, "question or observation changed")
                evidence = prior[i]["evidence"]
            passed = review(data, req, evidence)
            answers.append({"claim": claim, "evidence": evidence})
            if not quiet:
                print(show((req.mode, req.operation, *req.questions)))
                for line in describe(data, req, evidence, verbose):
                    print("  " + line)
            if not passed and req.mode != "ask":
                ok = False
                if not quiet:
                    print("  REFUSED")
        records.append({"study": binding, "requests": answers})
    return records, ok


def integers_only(value):
    if isinstance(value, dict):
        return all(map(integers_only, value.values()))
    if isinstance(value, list):
        return all(map(integers_only, value))
    return type(value) in (str, int)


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
            receipt = json.loads(args.verify.read_text(encoding="utf-8"))
            ensure(isinstance(receipt, list) and integers_only(receipt), "expected exact study records")
        records, ok = run(studies, receipt, args.json, args.proof)
        if args.json:
            print(json.dumps(records, indent=2))
        return 0 if ok else 1
    except (OSError, ValueError, TypeError, IndexError, KeyError, AttributeError, ArithmeticError,
            subprocess.CalledProcessError) as error:
        print(f"parley could not complete the study. {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
