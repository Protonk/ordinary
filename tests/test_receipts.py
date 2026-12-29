"""A receipt also has a human reader. Exercise both sides of the CLI."""
import json
from dataclasses import replace
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from parley.__main__ import run
from parley.material import load, support
from parley.syntax import parse


SOURCE = """(study receipt (admit astra rows+bonds) (weigh any) (apparatus exact)
  (ask (forget labels) (ever ordered))
  (require (latch 9 10) (first ordered)))"""


class Receipts(unittest.TestCase):
    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.source = Path(self.tmp.name) / "study.lisp"
        self.source.write_text(SOURCE)
        self.receipt = self.source.with_suffix(".json")

    def cli(self, status, *args):
        proc = subprocess.run([sys.executable, "-m", "parley", *args, self.source],
                              capture_output=True, text=True)
        self.assertEqual(proc.returncode, status, proc.stderr)
        if status == 2:
            self.assertEqual(proc.stdout, "")
            self.assertNotIn("Traceback", proc.stderr)
        return proc.stdout

    def test_trigger_prints_what_it_checks(self):
        rec = json.loads(self.cli(0, "--json"))
        self.receipt.write_text(json.dumps(rec))
        self.assertIn("Read (9 10). Set on [(0, '10')].", self.cli(0, "--verify", self.receipt))
        plan = rec[0]["requests"][1]["evidence"]["plans"][0]
        for extra in ([0, 4096], [0, 1], [0, -1], [1, 512], [0, 512], [0, 0, 0],
                      [False, 512], [0, 512.0]):
            with self.subTest(extra=extra):
                plan["on"] = [[0, 512], extra]
                self.receipt.write_text(json.dumps(rec))
                self.cli(2, "--verify", self.receipt)

    def test_verdict_and_policy(self):
        text = self.cli(0, "--json")
        rec = json.loads(text)
        self.assertEqual([q["verdict"] for q in rec[0]["requests"]], ["unmet", "met"])
        self.receipt.write_text(text)
        self.source.write_text(SOURCE.replace("(ask", "(require"))
        self.assertEqual(self.cli(1, "--json", "--verify", self.receipt), text)
        # A duplicate name can have different readings in different JSON readers.
        for bad in ("null", text.replace('"unmet"', '"met"'),
                    text.replace('"unmet"', '"met", "verdict": "unmet"'),
                    text.replace('"kind":', '"joint_bits": 0, "kind":'),
                    text.replace('"mask":', '"secret": 1, "mask":')):
            self.receipt.write_text(bad)
            self.cli(2, "--json", "--verify", self.receipt)

    def test_indices_bind_to_the_experiment(self):
        studies = parse(SOURCE)
        rec, _ = run(studies, quiet=True)
        data = load("astra", "rows+bonds", "exact")
        for changed in [replace(data, paths=data.paths[::-1]), replace(data, uphill=(40,)*4),
                        replace(data, opened=frozenset()), replace(data, seeds=(12,18,24,13))]:
            with patch("parley.receipts.load", return_value=changed):
                with self.assertRaisesRegex(ValueError, "different histories"):
                    run(studies, rec, quiet=True)

    def test_adapter_requires_flips_and_declared_census(self):
        raw = json.loads(subprocess.check_output(["deno", "run", "parley/strip.mjs",
                                                 "astra", "rows+bonds"]))
        for counts in (None, [], [1], [1, -1, 1, 1], [0]*4):
            with self.assertRaises(ValueError):
                support(dict(raw, seeds=counts), "astra", "rows+bonds", "recorded-census")
        raw["paths"][0][1] = 122
        with self.assertRaisesRegex(ValueError, "six flips"):
            support(raw, "astra", "rows+bonds", "exact")

    def test_mean_is_a_value_until_there_is_a_comparison(self):
        script = Path("parley/examples/thermal.lisp").read_text()
        with self.assertRaisesRegex(ValueError, "exact mean"):
            parse(script.replace("(ask", "(require"))
        rec, _ = run(parse(script), quiet=True)
        self.assertEqual(rec[0]["requests"][0]["verdict"], "value")
