"""Check the large negotiation against explicit products and separate rate bounds."""
import itertools
from fractions import Fraction
from pathlib import Path
import unittest
from unittest.mock import patch

from experiments.certificate import weights
from parley.__main__ import run
from parley.material import load
from parley.review import compare_classes, review
from parley.semantics import solve
from parley.syntax import parse


def cost(s):
    bits = [(s >> i) & 1 for i in range(12)]
    n = sum(bits)
    units = n*(12-n)
    for i,x in enumerate(bits):
        j = i + 1 if i%4 != 3 else i-3
        units += 12*(x == bits[j])
        if i < 8:
            units += 12*(x == bits[i+4]) + 3*(x == bits[j+4])
    return units


class Returns(unittest.TestCase):
    def test_million(self):
        programs = parse(Path("parley/examples/million.lisp").read_text())
        reports, ok = run(programs, quiet=True)
        self.assertTrue(ok)
        a,b,c = [[x["evidence"] for x in s["requests"]] for s in reports]
        self.assertEqual(a[0]["silent"], [2])
        self.assertEqual(a[0]["offers"], [["hit","all"], ["all","hit"]])
        self.assertNotIn("offers", a[1])
        self.assertEqual([record["offers"][0][0] for record in b], ["clear","hit"])
        self.assertEqual(c[0]["bits"], 0)
        a[0]["silent"] = []
        with self.assertRaises(ValueError):
            run(programs, reports, quiet=True)

    def test_empty_and_short_products(self):
        data = load("astra","rows+bonds","exact")
        for event in ("ordered","open","(large 0)","(large 1)"):
            for p,f in itertools.product(range(4),repeat=2):
                text = f"""(study a (admit astra rows+bonds) (weigh any) (apparatus exact)
                         (ask (keep (returns {p} {f}) 0) (ever {event})))"""
                req = parse(text)[0].requests[0]
                receipt = solve(data,req)
                test = data.test(req.questions[0][-1])
                def words(n):
                    return [(122,)+sum((part[1:] for part in parts),())
                            for parts in itertools.product(data.paths,repeat=n)]
                past, future = words(p), words(f)
                table = [tuple(any(map(test,x+y[1:])) for y in future) for x in past]
                self.assertEqual(receipt["bits"], (len(set(table))-1).bit_length())
                self.assertEqual(review(data,req,receipt),len(set(table)) == 1)
                if len(set(table)) > 1:
                    flags = [any(map(test,x)) for x in past]
                    hits = sum(flags)
                    choices = [["hit" if 2*hits >= len(flags) else "clear","all"]]
                    if any(all(col) for col in zip(*table)):
                        choices.append(["all","hit"])
                    self.assertEqual(receipt["offers"], choices)

    def test_cost_changes_choice(self):
        programs = parse(Path("parley/examples/band.lisp").read_text())
        records, ok = run(programs, quiet=True)
        self.assertTrue(ok)
        count, mass = [s["requests"][0]["evidence"] for s in records]
        self.assertEqual(count["offers"][0], ["hit","all"])
        self.assertEqual(mass["offers"][0], ["clear","all"])
        self.assertEqual(count["silent"],mass["silent"])
        data = load("astra","strain","exact")
        # Enclose exp(+x) by the positive series used for the clock study,
        # then invert. This check does not use parley's alternating series.
        lo = hi = all_lo = all_hi = 0
        for i,p in enumerate(data.paths):
            u = sum(max(0, cost(b)-cost(a)) for a,b in zip(p,p[1:]))
            x,y = weights(u, 18)
            all_lo += x
            all_hi += y
            band = any((s >> j) & 15 == 15 for s in p for j in (0,4,8))
            self.assertEqual(band, i not in count["silent"])
            if band:
                lo += x
                hi += y
        self.assertEqual(len(count["silent"]),478)
        self.assertLess(Fraction("0.4516221154"),Fraction(lo,all_hi))
        self.assertLess(Fraction(hi,all_lo),Fraction("0.4516221155"))
        with patch("parley.arithmetic.thermal_choice", return_value="hit"):
            with self.assertRaisesRegex(ValueError, "return bargain"):
                run(programs, quiet=True)
        mass["offers"][0][0] = "hit"
        with self.assertRaises(ValueError):
            run(programs, records, quiet=True)

    def test_comparison_and_ties(self):
        for h, c, p in itertools.product(range(1,16), range(1,16), range(1,16)):
            difference = (h+c)**p - 2*c**p
            self.assertEqual(compare_classes(h,c,p), (difference > 0) - (difference < 0))
        for weights in ("any","thermal"):
            study = parse(f"""(study tie (admit astra rows+bonds (at 1 (large 10)))
                           (weigh {weights}) (apparatus exact)
                           (ask (keep (returns 1 0) 0) (ever ordered)))""")
            receipt, _ = run(study, quiet=True)
            evidence = receipt[0]["requests"][0]["evidence"]
            self.assertEqual(evidence["tied"], 1)
            self.assertEqual(evidence["offers"], [["hit","all"]])
            evidence["offers"] = [["clear","all"]]
            self.assertTrue(run(study, receipt, quiet=True)[1])
            evidence["offers"].append(["all","hit"])
            with self.assertRaises(ValueError):
                run(study, receipt, quiet=True)

    def test_all_return_alphabets(self):
        for family, record, event in itertools.product(("astra","home"),
                ("gates","rows+bonds","strain"), ["ordered","open"]+[f"(large {i})" for i in range(12)]):
            claims = " ".join(f"(ask (keep (returns {p} 1) 0) (ever {event}))"
                              for p in (1, 2, 19, 500000))
            study = parse(f"(study rate (admit {family} {record}) (weigh thermal) (apparatus exact) {claims})")
            self.assertTrue(run(study, quiet=True)[1])

    def test_seed_does_not_buy_free_joins(self):
        with self.assertRaises(ValueError):
            parse("""(study no (admit astra rows+bonds) (weigh thermal)
            (apparatus all-seeds) (require (keep (returns 1 1) 1) (ever ordered)))""")
