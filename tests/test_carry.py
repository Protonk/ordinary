"""Try the checked operations and challenge their claimed domains."""
from collections import Counter
from copy import deepcopy
from fractions import Fraction
from itertools import product
import json
from pathlib import Path
import unittest
from unittest.mock import patch

from parley.__main__ import run
from parley.carry import evaluate, execute
from parley.material import load
from parley.syntax import parse

EXAMPLE = Path("parley/examples/carry.lisp").read_text()


def operation(record, i):
    return record["requests"][i]["evidence"]["steps"]


def mul(a, b):
    out = Counter()
    for i,c in a.items():
        for j,d in b.items():
            out[i+j] += c*d
    return out


def weighted(terms):
    return [(p, n) for p,n in sorted(terms.items()) if n]


class Successive(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.studies = parse(EXAMPLE)
        cls.records, ok = run(cls.studies, quiet=True)
        assert ok

    def test_policies_and_review(self):
        records = json.loads(json.dumps(self.records))
        self.assertEqual([[item["verdict"] for item in r["requests"]] for r in records],
                         [["unmet","met"],["met"],["unmet","met"],["met","unmet"],["unmet","met"]])
        with patch("parley.carry.plan", side_effect=AssertionError("review called solver")):
            self.assertTrue(run(self.studies, records, quiet=True)[1])
            self.assertFalse(run(parse(EXAMPLE.replace("(ask ", "(require ")), records, quiet=True)[1])

    def test_reject_false_certificates(self):
        for i, j, change in [
            (0, 0, lambda s: s[-1].update(pair=[0, 1])),
            (0, 0, lambda s: s.append({})),
            (0, 1, lambda s: s[-1]["table"].pop()),
            (0, 1, lambda s: s[0]["table"].append([[5], [5]])),
            (0, 1, lambda s: s[1]["table"][0][1].__setitem__(0, 42)),
            (1, 0, lambda s: s.pop()),
            (1, 0, lambda s: s[1]["forms"][0][0].__setitem__(1, "1")),
            (1, 0, lambda s: s[1]["forms"][0][0].__setitem__(1, "0/1")),
            (2, 0, lambda s: s[-1]["difference"][0].__setitem__(1, True)),
            (3, 0, lambda s: s[-1]["forms"][0].pop()),
            (3, 1, lambda s: s[-1].update(difference=[[2, 1], [-2, -1]])),
            (4, 1, lambda s: s[0].update(side_data=1)),
        ]:
            records = deepcopy(self.records)
            change(operation(records[i], j))
            with self.subTest(i=i, j=j), self.assertRaises(ValueError):
                run(self.studies, records, quiet=True)

    def test_tables_act_only_on_the_segment(self):
        for word in product((-1,1), repeat=2):
            outputs = list(evaluate(operation(self.records[0],1), [(x,) for x in word]))
            self.assertEqual(outputs, [(word[0],), (sum(word)**2,)])
        for p in load("astra", "rows+bonds", "exact").paths:
            result = list(evaluate(operation(self.records[-1],1), [p[:2], p[1:5], p[4:]]))
            self.assertEqual(result, [(int(634 in p[:t+1]),) for t in (1,4,6)])

    def test_signed_means(self):
        data = load("slips", "3", "exact")
        nums, den = execute(data, operation(self.records[2], 1))
        self.assertEqual(nums[0][0] / den[0], 3)
        for size in range(1, 8):
            study = parse(f"(study e (admit slips {size}) (weigh thermal) (apparatus exact)"
                          f"(require (carry) {'(net square)'*size}))")
            rec, ok = run(study, quiet=True)
            self.assertTrue(ok)
            nums, den = execute(load("slips", str(size), "exact"), operation(rec[0],0))
            self.assertEqual(nums[0], {})
            self.assertEqual(nums[1][0], size * 2**size)
            self.assertEqual(den[0], 2**size)

    def test_window_against_all_labelled_histories(self):
        # Independent full expansion of the 243 words. Derive the hold by
        # counting every missing flip directly from the contact graph.
        def energy(s):
            v = [(s >> i) & 1 for i in range(12)]
            n = sum(v)
            return (n*(12-n) + sum(12*(v[i] == v[i//4*4 + (i+1)%4]) for i in range(12))
                    + sum(12*(v[i] == v[i+4])+3*(v[i] == v[i//4*4 + (i+1)%4 + 4])
                          for i in range(8)))

        def hold(s):
            w = Counter({0:16})
            for j in range(12):
                ns = {j-4, j+4, j//4*4+(j+1)%4, j//4*4+(j-1)%4}
                if any(0 <= k < 12 and (s >> k) & 1 for k in ns):
                    w[max(0, energy(s ^ (1 << j))-energy(s))] -= 1
            return w

        holds = list(map(hold, [495,367,367,2415,2415]))
        mass, second, positions = Counter(), Counter(), Counter()
        for word in product([-1,0,1], repeat=5):
            positions[sum(word)] += 1
            weight = {0: 1}
            for a, h in zip(word, holds):
                if not a:
                    weight = mul(weight, h)
            for k, v in weight.items():
                mass[k] += v
                second[k] += sum(word)**2*v
        self.assertEqual(positions[-2], 30)
        data = load("slips","window","exact")
        nums, den = execute(data, operation(self.records[3], 0))
        self.assertEqual(weighted(second), weighted(nums[0]))
        self.assertEqual(weighted(mass), weighted(den))
        # The short formula is strictly increasing in z at each opportunity.
        z = term = Fraction(1)
        for i in range(1,12):
            term *= Fraction(-1, 18*i)
            z += term
        def at(u):
            return sum(2/(2 + sum(c*u**p for p,c in h.items())) for h in holds)
        self.assertLess(Fraction("1.146121606978710"), at(z))
        self.assertLess(at(z-term), Fraction("1.146121606978711"))

    def test_invalid_promises(self):
        for old,new in [("slips 2", "slips 0"),
                        ("slips 2", "slips 4"), ("(net)", "(net net)"),
                        ("(net)", "(bogus)"), ("(net)", "()"), ("(net)", "net"),
                        ("carry 1 4 6", "carry 4 1 6"), ("carry 1 4 6", "carry 1 1 6"),
                        ("(ever ordered)", "(at 5 ordered)"),
                        ("(apparatus exact)", "(apparatus all-seeds)")]:
            self.assertIn(old, EXAMPLE)
            with self.subTest(new=new), self.assertRaises(ValueError):
                parse(EXAMPLE.replace(old,new))

    def test_archival_counts(self):
        text = Path("parley/examples/seeds.lisp").read_text()
        data = load("astra","rows+bonds","recorded-census")
        self.assertEqual(data.seeds, (12,18,24,13))
        self.assertTrue(run(parse(text), quiet=True)[1])
        with self.assertRaises(ValueError):
            parse(text.replace("recorded-census","all-seeds"))
        with self.assertRaises(ValueError):
            parse(text.replace("(mean) (ever ordered)", "(carry 1) (none)"))
