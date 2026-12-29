"""A late numerical answer may be much cheaper than an authentic ruler."""
from dataclasses import replace
from fractions import Fraction
from pathlib import Path
import unittest

from parley.agreement import agree_ruler
from parley.calibration import experiment
from parley.check_rulers import check_error
from parley.receipts import examine
from parley.rulers import Ruler, native_laps
from parley.syntax import parse


class Resolution(unittest.TestCase):
    def test_public_midpoint_at_every_cut(self):
        s, = parse(Path("parley/examples/resolution.lisp").read_text())
        data, r, ok = examine(s)
        self.assertTrue(ok)
        self.assertEqual([q["evidence"]["bits"] for q in r["requests"]], [2,2,0])
        for i, radius in ((1,0), (2,Fraction(1,24))):
            write, read = agree_ruler(s, r, i)
            for path in native_laps(152):
                reply = read(*write(path))
                self.assertFalse(hasattr(reply, "append"))
                if i == 2:
                    self.assertEqual(write(path), ((),0))
                errors = set()
                for k in range(152,305):
                    exact = Fraction(sum(x < k for x in path),12)
                    got = reply.read(Fraction(k,152))
                    self.assertEqual(got, reply.read_cut(k))
                    errors.add(abs(exact-got))
                self.assertEqual(max(errors), radius)
        trial = experiment(data, s.requests[-1])
        bad = replace(trial, targets=((trial.rulers[0].keys,),)*4)
        with self.assertRaises(ValueError):
            check_error(bad, Fraction(1,24))

    def test_boundary_multiple_lap_lengths_and_singletons(self):
        for n in (1, 2, 16, 26, 142, 152, 500, 1024):
            laps = native_laps(n)
            p = len(laps[0])
            s, = parse(f"""(study grid (admit laps {n})(weigh any)(apparatus exact)
                           (design (ruler (rebuild film)) (within 1/{2*p+1}))
                           (design (ruler (rebuild film)) (within 1/{2*p})))""")
            _, record, ok = examine(s)
            self.assertTrue(ok)
            self.assertEqual([r["evidence"]["bits"] for r in record["requests"]],
                             [(len(laps)-1).bit_length(), 0])

    def test_cut_and_strict_ties(self):
        r = Ruler(3, (-2,0,0,1,2))
        for i in range(-12,12):
            self.assertEqual(r.read_cut(i), r.read(Fraction(i,3)))
        self.assertEqual(r.read(0), Fraction(1,5))
        self.assertEqual(r.read("1/3"), Fraction(3,5))
        with self.assertRaises(ValueError):
            r.read_cut(False)
        for q in ("(within -1)", "(within sqrt2)", "(within 1.0)", "(within 1) (any)"):
            with self.assertRaises(ValueError):
                parse(f"(study x (admit laps 1)(weigh any)(apparatus exact)"
                      f"(design (ruler (rebuild film)) {q}))")
