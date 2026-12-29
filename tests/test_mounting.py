"""Check which history can be followed by which future on the new specimen."""
from fractions import Fraction as F
from pathlib import Path
import unittest

from parley.__main__ import run
from parley.material import load
from parley.syntax import parse


def turn(path):
    x = F(0)
    for s in path[1:]:
        k = F(1, 2) + ((s >> 5) & 1) - ((s >> 7) & 1)
        x = max(F(0), (31*x-k)/32)
    return x


class Mounting(unittest.TestCase):
    def test_home(self):
        free = load("mounting", "gates", "exact")
        seated = load("mounting", "seated", "exact")
        self.assertEqual(len(free.paths), 4)
        self.assertEqual(seated.paths, tuple(p for p in free.paths if turn(p) == 0))
        for p in free.paths:
            self.assertEqual(p[4], 347)
            self.assertEqual(turn(p[:5]), F(59519, 2**21) if p[1] == 475 else 0)
            self.assertEqual(turn(p), F(56149183, 2**31) if p[1] == p[5] == 475 else 0)

    def test_no_false_join(self):
        # The move-four sizes alone do not separate past and future once
        # the condition on the final mounting is imposed.
        query = parse("""(study splice (admit mounting seated)
            (weigh any) (apparatus exact) (design (keep 4) (at 1 (large 7))))""")
        with self.assertRaisesRegex(ValueError, "invent histories"):
            run(query, quiet=True)
        for admission in ("astra seated", "mounting strain", "mounting gates (ever ordered)"):
            with self.assertRaises(ValueError):
                parse(f"""(study bad (admit {admission}) (weigh any)
                    (apparatus exact) (design (keep 4) (at 1 (large 7))))""")

    def test_price(self):
        study = parse(Path("parley/examples/mounting.lisp").read_text())
        receipts, ok = run(study, quiet=True)
        self.assertTrue(ok)
        self.assertTrue(run(study, receipt=receipts, quiet=True)[1])
        evidence = [r["requests"][0]["evidence"] for r in receipts]
        self.assertEqual([e["bits"] for e in evidence[:3]], [1, 0, 1])
        self.assertEqual([e["terms"] for e in evidence[3:]], [[[71, 2, 4]], [[71, 1, 3]]])
