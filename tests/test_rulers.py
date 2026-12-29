"""Exercise the two sides of a ruler agreement and challenge its evidence."""
from copy import deepcopy
from fractions import Fraction
import json
from pathlib import Path
import pickle
import unittest
from unittest.mock import patch

from parley.__main__ import run
from parley.agreement import agree_ruler
from parley.receipts import examine
from parley.rulers import histories, measured, native_laps, Ruler
from parley.syntax import parse


EXAMPLE = Path("parley/examples/rulers.lisp").read_text()


def study(admission, requests, weights="any"):
    return parse(f"(study test (admit {admission})(weigh {weights})(apparatus exact)"
                 f"{requests})")[0]


class Agreements(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.studies = parse(EXAMPLE)
        cls.records, ok = run(cls.studies, quiet=True)
        assert ok

    def test_prices_and_policies(self):
        prices = [[q["evidence"]["bits"] for q in s["requests"]] for s in self.records]
        self.assertEqual(prices, [[0,0,1,0], [0,1,1,1,2,2,0,0,1,1], [0,6,5], [2,3,5]])
        with patch("parley.calibration.plan", side_effect=AssertionError("unexpected solver")):
            receipts = json.loads(json.dumps(self.records))
            self.assertTrue(run(self.studies, receipts, quiet=True)[1])
            self.assertFalse(run(parse(EXAMPLE.replace("(ask ", "(require ")), receipts, quiet=True)[1])

    def test_supplied_and_measured_differ(self):
        paths = native_laps(26)
        for i, wanted in enumerate(((Fraction(11,26),)*2, (Fraction(4,7), Fraction(3,7)))):
            write, read = agree_ruler(self.studies[0], self.records[0], i)
            self.assertEqual(tuple(read(*write(p)).read("sqrt2") for p in paths), wanted)
            self.assertEqual(tuple(len(write(p)[0]) for p in paths), (i*7,)*2)
            with self.assertRaises(ValueError):
                read(*write(paths[0])).read(1)

    def test_public_reader_can_travel_first(self):
        # Send only a copy of the reader. It is already complete before we
        # choose a history. Drop both support and writer before consulting it.
        write, reader = agree_ruler(self.studies[1], self.records[1], 7)
        sent = pickle.dumps(reader)
        self.assertFalse(reader.replies)
        self.assertIsNone(reader.reference)
        tickets = [write(p) for p in native_laps(152)]
        self.assertEqual(tickets, [((k,),0) for k in (153,155,159,160)])
        del write, reader
        with (patch("parley.rulers.native_laps", side_effect=AssertionError),
              patch("parley.calibration.experiment", side_effect=AssertionError)):
            read = pickle.loads(sent)
            rulers = [read(*t) for t in tickets]
            self.assertEqual([r.read("sqrt2") for r in rulers], [Fraction(1,2)]*4)
            for i, k in enumerate((154,157,160), 1):
                self.assertEqual([r.count(Fraction(k,152)) for r in rulers], [1]*i+[0]*(4-i))
            for bad in (((True,), 0), ((153,), False), ((151,), 0), ((153,), 1)):
                with self.assertRaises(ValueError):
                    read(*bad)

    def test_decoders_on_every_admitted_history(self):
        for s, r in zip(self.studies, self.records):
            data, _, _ = examine(s, r)
            for i, q in enumerate(s.requests):
                if q.questions != (("any",),):
                    continue
                write, read = agree_ruler(s, r, i)
                for path in histories(data):
                    got = read(*write(path))
                    self.assertEqual(got, measured(data, path))
                with self.assertRaises(ValueError):
                    write((True,))
                self.assertEqual(len(read.replies), r["requests"][i]["evidence"]["cost"]["reply_rows"])

    def test_offer_must_precede_the_path(self):
        s, r = self.studies[1], self.records[1]
        with self.assertRaises(ValueError):
            agree_ruler(s, r, 4)
        offers = r["requests"][4]["evidence"]["blocks"][0]["offers"]
        self.assertEqual(len(offers), 7)
        for j, offer in enumerate(offers):
            write, read = agree_ruler(s, r, 4, {(): j})
            for p, tag in zip(native_laps(152), offer["code"]):
                if tag < 0:
                    with self.assertRaises(ValueError):
                        write(p)
                    continue
                replies = read(*write(p))
                for k, (_,x) in enumerate(s.requests[4].questions):
                    if k in offer["columns"]:
                        self.assertEqual(replies.read(x),
                                         Fraction(sum(v < Fraction(x)*152 for v in p),12))
                    else:
                        with self.assertRaises(ValueError):
                            replies.read(x)

    def test_a_new_label_separates_equal_old_answers(self):
        a, b = (-1,-1,0,0,0), (-1,0,0,0,-1)
        s, r = self.studies[3], self.records[3]
        write, read = agree_ruler(s, r, 0)
        self.assertEqual(write(a), write(b))
        self.assertEqual(read(*write(a)).read(0), Fraction(4,5))
        with self.assertRaises(ValueError):
            read(*write(a)).read(-1)
        write, read = agree_ruler(s, r, 2)
        x, y = read(*write(a)), read(*write(b))
        self.assertEqual(x.separate(y), -1)
        self.assertEqual((x.read(-1), y.read(-1)), (Fraction(3,5), 0))
        with self.assertRaises(ValueError):
            write((-1,-1,-1,-1,-1))

    def test_reject_changed_receipts(self):
        s = self.studies[1]
        for mutate in (
            lambda e: e["cost"].update(payload_bits=True),
            lambda e: e["cost"].update(reply_rows=3),
            lambda e: e.update(bits=0),
            lambda e: e.update(bits=2.0),
            lambda e: e["blocks"][0]["code"].__setitem__(3,0),
            lambda e: e["blocks"][0]["state"].append(153),
            lambda e: e["blocks"][0].update(side_key=153),
        ):
            r = deepcopy(self.records[1])
            mutate(r["requests"][5]["evidence"])
            with self.assertRaises(ValueError):
                agree_ruler(s, r, 5)
        for before, after in (("laps 152", "laps 151"), ("below 154", "below 155"),
                              ("net -2", "net 2")):
            with self.assertRaises(ValueError):
                run(parse(EXAMPLE.replace(before, after)), self.records, quiet=True)

    def test_reject_incompatible_requests(self):
        for admission, req in (("laps 0","(require (ruler supplied) (any))"),
                               ("laps 26","(require (ruler retained 0) (any))"),
                               ("laps 26","(ask (ruler (rebuild key)) (any))"),
                               ("laps 26","(design (ruler (rebuild net)) (any))"),
                               ("laps 26","(design (ruler (rebuild film)) (any) (below 1))"),
                               ("laps 26","(design (ruler (rebuild film)) (below 1) (below 2/2))"),
                               ("laps 26","(design (ruler (rebuild film)) (below 1.0))"),
                               ("laps 26","(design (ruler (rebuild film)) (below 1/0))"),
                               ("slips window","(design (ruler (rebuild key)) (any))"),
                               ("slips 1 (net 1)","(ask (carry) (net))"),
                               ("slips 1 (net 0)","(require (ruler retained) (any))"),
                               ("slips window (net 1)","(ask (precision resume (nearest 2 1)) (sign))")):
            with self.subTest(req=req), self.assertRaises(ValueError):
                examine(study(admission, req))
        with self.assertRaises(ValueError):
            study("slips window", "(require (ruler supplied) (any))", "thermal")
        for label in (True, 0.5, "1.0"):
            with self.assertRaises(ValueError):
                Ruler(1, (0,)).read(label)


class Updating(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.studies = parse(Path("parley/examples/updating.lisp").read_text())
        cls.records, ok = run(cls.studies, quiet=True)
        assert ok

    def test_register_at_every_cut(self):
        from itertools import product
        from parley.carry import evaluate
        items = self.records[0]["requests"]
        self.assertEqual([item["verdict"] for item in items], ["unmet", "unmet", "met"])
        self.assertEqual([len(item["evidence"]["steps"]) for item in items], [2,4,5])
        steps = items[2]["evidence"]["steps"]
        for p in product((-1,0,1), repeat=5):
            got = list(evaluate(steps, [(a,) for a in p]))
            x, keys = 0, []
            for i, increment in enumerate(p):
                keys.append(x)
                x += increment
                self.assertEqual(got[i], ((x,) if i < 4 else ()) + tuple(sorted(keys)))
        with self.assertRaises(ValueError):
            study("slips 1", "(ask (carry) (ruler))", "thermal")

    def test_current_ruler_is_insufficient_to_extend_it(self):
        from itertools import product
        s, r = self.studies[1], self.records[1]
        self.assertEqual([item["evidence"]["bits"] for item in r["requests"]], [0,3,7])
        groups = {}
        extended = set()
        for i in (1, 2):
            write, read = agree_ruler(s, r, i)
            for p in product((-1,0,1), repeat=5):
                old = tuple(sorted(sum(p[:j]) for j in range(5)))
                now = tuple(sorted((*old, sum(p))))
                groups.setdefault(old, set()).add(sum(p))
                extended.add(now)
                word, tag = write(p)
                self.assertEqual(word, old if i == 1 else ())
                self.assertEqual(read(word, tag).keys, now)
        self.assertEqual(len(extended), 79)
        self.assertEqual(max(map(len, groups.values())), 5)
        self.assertEqual(groups[-2,-1,-1,0,0], {-3,-2,-1,0,1})
