"""Commit one code before learning which identified band survives."""
from copy import deepcopy
from itertools import product
from pathlib import Path
import unittest
from unittest.mock import patch

from parley.agreement import agree_ruler
from parley.calibration import Trial
from parley.check_rulers import review_damage
from parley.damage import design
from parley.receipts import examine
from parley.ruler_reader import Survivor
from parley.rulers import native_laps
from parley.syntax import parse


class Damage(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.study, = parse(Path("parley/examples/damage.lisp").read_text())
        _, cls.record, ok = examine(cls.study)
        assert ok

    def test_one_mark_for_every_survivor(self):
        self.assertEqual([q["evidence"]["bits"] for q in self.record["requests"]], [1,1,1,2,2])
        paths = native_laps(142)
        for i in range(3):
            write, read = agree_ruler(self.study, self.record, i)
            for j,p in enumerate(paths):
                word, bit = write(p)
                self.assertEqual(word, (int(i == j),))
                self.assertIn(bit, (0,1))
                self.assertEqual(read(word, bit).keys, tuple(sorted(p)))
        with self.assertRaises(ValueError):
            agree_ruler(self.study, self.record, 3)
        write, read = agree_ruler(self.study, self.record, 4)
        # The only legal wire object is a single identified survivor.
        for j,p in enumerate(paths):
            bands, tag = write(p)
            for i in range(3):
                survivor = bands.keep(i)
                self.assertEqual(survivor, Survivor(i, int(i == j)))
                self.assertEqual(read(survivor, tag).keys, tuple(sorted(p)))
            for forged in (bands, bands.counts, Survivor(True, 0), Survivor(0, 2)):
                with self.assertRaises(ValueError):
                    read(forged, tag)
            with self.assertRaises(ValueError):
                bands.keep(-1)
        with self.assertRaises(TypeError):
            read.replies[0] = read.replies[1]
        # Independently refute every assignment of a bit to the three laps.
        for bits in product((0,1), repeat=3):
            self.assertTrue(any(len({(bits[j], i == j) for j in range(3)}) < 3 for i in range(3)))

    def test_bound_and_tag_must_both_check(self):
        with patch("parley.damage.design", side_effect=AssertionError):
            self.assertTrue(examine(self.study, self.record)[2])
            for change in (lambda e: e["code"].__setitem__(1, 0),
                           lambda e: e["bound"].update(clique=[0,1]),
                           lambda e: e["bound"].update(clique=[0,0,1]),
                           lambda e: e.update(code=[0,1,True]),
                           lambda e: e["cost"].update(survivors=3)):
                r = deepcopy(self.record)
                change(r["requests"][4]["evidence"])
                with self.assertRaises(ValueError):
                    examine(self.study, r)

    def test_tree_when_no_clique_certifies_the_price(self):
        # A synthetic five-cycle for the generic colour search and checker.
        # Field j agrees only on the endpoints of edge j.
        fields = tuple(tuple(0 if i in (j,(j+1)%5) else i+1 for j in range(5)) for i in range(5))
        trial = Trial((), (), fields, tuple((i,) for i in range(5)))
        code, bound = design(trial)
        self.assertIn("tree", bound)
        claim = {"code": code, "bound": bound}
        self.assertEqual(review_damage(trial, claim), 2)
        bound["tree"][1].pop()
        with self.assertRaises(ValueError):
            review_damage(trial, claim)

    def test_surviving_a_named_question_does_not_require_a_full_ruler(self):
        s, = parse("""(study one (admit laps 142) (weigh any) (apparatus exact)
                      (require (ruler (rebuild (one-of (band 1 145/142)
                                                        (band 145/142 147/142))) 0)
                               (below sqrt2)))""")
        _, r, ok = examine(s)
        self.assertTrue(ok)
        write, read = agree_ruler(s, r, 0)
        for p in native_laps(142):
            bands, tag = write(p)
            self.assertEqual(tag, 0)
            for i in (0,1):
                reply = read(bands.keep(i), tag)
                self.assertEqual(reply.read("sqrt2") * 2, 1)
                with self.assertRaises(ValueError):
                    reply.read(1)
