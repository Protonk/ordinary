"""Exercise both instruments, including failed promises and evidence."""
from contextlib import redirect_stdout
from copy import deepcopy
from fractions import Fraction as F
from io import StringIO
from itertools import product
import json
from pathlib import Path
import unittest
from unittest.mock import patch

from parley.__main__ import run
from parley.agreement import agree_precision
from parley.precision import positions
from parley.radix import ROOT, Number, answer, rounded
from parley.receipts import examine
from parley.syntax import parse

EXAMPLE = Path("parley/examples/precision.lisp").read_text()
ROUTES = Path("parley/examples/routes.lisp").read_text()
MANTISSA = Path("parley/examples/mantissa.lisp").read_text()


def trials(record, i):
    return record["requests"][i]["evidence"]["trials"]


class Precision(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.studies = parse(EXAMPLE + ROUTES)
        cls.records, ok = run(cls.studies, quiet=True)
        assert ok

    def instruments(self, study, request, **kwargs):
        return agree_precision(self.studies[study], self.records[study], request, **kwargs)

    def test_full_spectrum(self):
        for i, decode, resume in [(0, [7,9,10,11,12], [10,11,12]),
                                  (1, [10,12,13,14,15,16,17,18], [15,17,18])]:
            r = self.records[i]
            self.assertEqual([j for j,t in enumerate(trials(r, 0), 1) if t["bits"] == 0], decode)
            self.assertEqual([j for j,t in enumerate(trials(r, 1), 1) if not t["wrong"]], resume)
            self.assertTrue(all(req["evidence"]["beyond"] for req in r["requests"][:2]))
            for j in resume:
                write, read = self.instruments(i, 1, trial=j-1)
                for h, digit in zip([8,7] if not i else [11,10], [5,1] if not i else [6,1]):
                    x = Number(1, F(1, 1 << h))
                    self.assertEqual(read(*write(x), ("digit","dec")), digit)
        with self.assertRaises(ValueError):
            self.instruments(0, 1, trial=6)  # decode alone works here
        with self.assertRaises(ValueError):
            self.instruments(0, 0)  # do not choose the width after arrival
        with self.assertRaises(ValueError):
            self.instruments(0, 1, trial=True)

    def test_tags_and_concessions(self):
        x, y = Number(1, F(1,256)), Number(1, F(1,128))
        q, other = ("digit","dec"), ("bin","200")
        write, read = self.instruments(0, 3)
        w = (129, 128)
        self.assertEqual((write(x), write(y)), ((w, 0), (w, 1)))
        self.assertEqual([read(w, i, q) for i in [0, 1]], [5, 1])
        for bad in [((258,256),0,q), (w, True, q), (w,0,("value",)), ((129.,128),0,q)]:
            with self.assertRaises(ValueError):
                read(*bad)
        with self.assertRaises(ValueError):
            write(ROOT)
        with self.assertRaises(ValueError):
            self.instruments(0, 2)
        with self.assertRaises(ValueError):
            self.instruments(0, 2, choices={w: False})
        write, read = self.instruments(0, 2, choices={w: 0})
        self.assertEqual(read(*write(x), q), 5)
        with self.assertRaises(ValueError):
            write(y)
        write, read = self.instruments(0, 2, choices={w: 1})
        for v in (x,y):
            self.assertEqual(read(*write(v), other), 0)
            with self.assertRaises(ValueError):
                read(*write(v), q)

    def test_sticky_is_an_input_promise(self):
        write, read = self.instruments(0, 5)
        q = ("value", ("nearest","2","7"))
        for h, word, result in [(8,(1,1,0),1), (7,(1,1,1),F(65,64))]:
            self.assertEqual(write(Number(1, F(1, 1 << h))), (word, 0))
            self.assertEqual(read(word, 0, q), Number(result))
            with self.assertRaises(ValueError):
                read((*word, 1), 0, q)  # no extra slot
        # At six bits only R distinguishes the two digit answers.
        self.assertEqual(trials(self.records[0], 7)[0]["bits"], 1)
        write, read = self.instruments(0, 8)
        for h, r, result in [(8,0,5), (7,1,1)]:
            self.assertEqual(write(Number(1, F(1,1 << h))), ((1,1,0,r),0))
            self.assertEqual(read((1,1,0,r), 0, ("digit","dec")), result)
        # Same G and R. S must return when a rational precursor is possible.
        self.assertEqual(trials(self.records[3], 0)[0]["bits"], 1)
        write, read = self.instruments(3, 1)
        for x, s, result in [(ROOT,1,F(23,16)), (Number(F(45,32)),0,F(11,8))]:
            w = (11,8,1,0,s)
            self.assertEqual(write(x), (w,0))
            self.assertEqual(read(w, 0, ("value", ("nearest","2","5"))), Number(result))
            with self.assertRaises(ValueError):
                read(w[:-1], 0, ("value", ("nearest","2","5")))

    def test_glass_and_routes(self):
        write, read = self.instruments(2, 1)
        for path in product([-1,0,1], repeat=5):
            pos = sum(path)
            self.assertEqual(read(*write(pos), ("sign",)), (pos > 0) - (pos < 0))
            self.assertEqual(read(*write(pos), ("digit",)), abs(pos))
        self.assertEqual(write(-5)[0], write(-4)[0])
        self.assertEqual(write(4)[0], write(5)[0])
        with self.assertRaises(ValueError):
            write(6)
        self.assertEqual([t["wrong"] for t in trials(self.records[5], 0)],
                         [[],[0,0],[0,0],[],[],[]])
        for i in (2,3):
            write, read = self.instruments(4, i)
            self.assertEqual(write(620), ((620,1), 0))
            self.assertEqual(read(*write(620), ("value",)), Number(620))

    def test_proof_rendering_and_replay(self):
        records = json.loads(json.dumps(self.records))
        with patch("parley.precision.plan", side_effect=AssertionError("review called solver")), \
             patch("parley.precision.beyond", side_effect=AssertionError("review searched for endpoints")):
            out = StringIO()
            with redirect_stdout(out):
                self.assertTrue(run(self.studies, records, verbose=True)[1])
            self.assertIn("Every precision from 17 onward works.", out.getvalue())
            self.assertIn("620 → 624 → 627 → 630 → 627 → 624 → 620", out.getvalue())
            self.assertIn("Reconstruct sticky as 1", out.getvalue())
            self.assertFalse(run(parse((EXAMPLE + ROUTES).replace("(ask ", "(require ")),
                                 records, quiet=True)[1])

    def test_refuse_tampering(self):
        for i, j, mutate in [
            (0,0,lambda ts: ts.pop(7)),
            (0,0,lambda ts: ts.reverse()),
            (0,0,lambda ts: ts[7].update(bits=0)),
            (0,0,lambda ts: ts[7].update(bits=True)),
            (0,0,lambda ts: ts[7]["blocks"][0].update(code=[0,0])),
            (0,0,lambda ts: ts[7]["blocks"][0].update(state=[258,256])),
            (0,1,lambda ts: ts[9].update(wrong=[0,0])),
            (0,1,lambda ts: ts[0].update(wrong=[False,0])),
            (0,2,lambda ts: ts[0]["blocks"][0]["offers"].pop()),
            (0,5,lambda ts: ts[0].update(sent=["guard","round","sticky"])),
            (1,1,lambda ts: ts[15].update(wrong=[])),
            (2,0,lambda ts: ts[0]["blocks"].pop()),
            (3,1,lambda ts: ts[0].update(sent=["guard","round"])),
            (4,2,lambda ts: ts[0].update(trace=[620])),
            (5,0,lambda ts: ts[1].update(format=ts[0]["format"])),
        ]:
            rec = deepcopy(self.records[i])
            mutate(trials(rec, j))
            with self.subTest(i=i,j=j), self.assertRaises(ValueError):
                examine(self.studies[i], rec)
        rec = deepcopy(self.records[1])
        rec["requests"][1]["evidence"]["beyond"][0][1] = "42"
        with self.assertRaises(ValueError):
            examine(self.studies[1], rec)
        for edit in [("inc inc half","inc inc inc"), ("digit dec","digit inc"),
                     ("nearest 2 8","nearest 2 9"), ("sqrt2","1")]:
            with self.assertRaises(ValueError):
                examine(parse(EXAMPLE.replace(*edit))[0], self.records[0])

    def test_do_not_claim_a_tail_from_a_coincidence(self):
        # Adjacent numbers bracket a decimal boundary. Only one is tried.
        study = parse("""(study edge (admit walk 1/10 ()) (weigh any) (apparatus exact)
          (design (precision resume (nearest 2 4 5)) (digit)))""")[0]
        _, receipt, ok = examine(study)
        self.assertTrue(ok)
        self.assertEqual(receipt["requests"][0]["evidence"]["beyond"], [])
        self.assertEqual(answer(rounded(Number(F(1,10)), "nearest", 2, 6), ("digit",)), 9)

    def test_same_position_and_distinct_histories(self):
        study = parse("""(study same (admit walk sqrt2 (inc dec) (double half))
        (weigh any) (apparatus exact)
        (require (precision (decode 0) (chop 10 1)) (value)))""")[0]
        data, _, ok = examine(study)
        self.assertTrue(ok)
        self.assertEqual(data.size, 2)
        self.assertEqual(positions(data), (ROOT,))

    def test_mantissa_boundaries(self):
        study, other = parse(MANTISSA)
        data, rec, ok = examine(study)
        self.assertTrue(ok)
        self.assertEqual([i for i,t in enumerate(trials(rec, 2), 1) if t["bits"]],
                         [*range(1, 210), 418, 419])
        for n, bins in [(200,[0]), (210,[0,1]), (417,[0,1]), (418,[1]), (419,[1]), (420,[1,2])]:
            self.assertEqual([b["state"][0] for b in trials(rec, 2)[n-1]["blocks"]], bins)
        self.assertEqual(rec["requests"][2]["evidence"]["beyond"], list(map(str, positions(data))))
        # At 420 the observations differ but the log gap bound still fails.
        shorter = parse(MANTISSA.replace("1 421", "420 420"))[0]
        _, short_record, ok = examine(shorter)
        self.assertTrue(ok)
        scope = short_record["requests"][2]["evidence"]
        self.assertEqual(scope["beyond"], [])
        scope["beyond"] = list(map(str, positions(data)))
        with self.assertRaisesRegex(ValueError, "insufficient mantissa gap"):
            examine(shorter, short_record)
        write, read = agree_precision(study, rec, 0)
        for x in positions(data):
            self.assertEqual(read(*write(x), ("value",)), x)
        # One bin index is the entire observation.
        write, read = agree_precision(study, rec, 2, trial=419)
        for x, b, digit in zip(positions(data), [1,2], [5,1]):
            self.assertEqual(write(x), ((b,),0))
            self.assertEqual(read((b,), 0, ("digit","dec")), digit)
        rec["requests"][2]["evidence"]["beyond"].reverse()
        with self.assertRaises(ValueError):
            examine(study, rec)
        _, other_rec, _ = examine(other)
        write, read = agree_precision(other, other_rec, 1)
        self.assertEqual(write(1)[0], write(10)[0])
        self.assertEqual(read(*write(10), ("value",)), Number(10))
        for bad in ["resume (mantissa)", "(decode 0) (mantissa 0)", "(decode 0) (mantissa 1 4)"]:
            with self.assertRaises(ValueError):
                parse(MANTISSA.replace("(decode 0) (mantissa)", bad))

    def test_no_free_sign_decade_or_negative_zero(self):
        study = parse("""(study magnitudes (admit walk 0 () (inc) (dec) (inc double double inc double))
          (weigh any) (apparatus exact)
          (require (precision (decode 2) (mantissa)) (value))
          (require (precision (decode 2) (mantissa 200)) (value))
          (design (precision (decode 2) (mantissa 1 4)) (value)))""")[0]
        _, rec, ok = examine(study)
        self.assertTrue(ok)
        for i in (0,1):
            write, read = agree_precision(study, rec, i)
            self.assertEqual(len({write(x)[0] for x in [1,-1,10]}), 1)
            self.assertNotEqual(write(0)[0], write(1)[0])
            self.assertEqual(read(*write(-1), ("value",)), Number(-1))
        self.assertEqual(rec["requests"][2]["evidence"]["beyond"], [])

    def test_reject_ambiguous_contracts(self):
        for before, after in [
            ("walk sqrt2", "walk 2/2"), ("walk sqrt2", "walk 1/0"), ("walk sqrt2", "walk 1.5"),
            ("walk sqrt2", "walk ()"), ("inc inc", "inc plus"), ("inc inc", "(nearest 2 1 7) inc"),
            ("weigh any", "weigh thermal"), ("decode 0", "decode -1"), ("decode 0", "resume"),
            ("grs 7 guard", "grs 7 round guard"), ("resume (grs 7)", "resume (grs 7 guard)"),
            ("grs 7 guard", "grs 7 guard guard"), ("nearest 2 1 12", "nearest 2 5 1"),
            ("nearest 2 8", "nearest 2 8 10"), ("nearest 2 8", "nearest 1 8"),
            ("nearest 2 8", "nearest 2 0"), ("odd 2 10", "odd 3 10"),
            ("(bin 200)", "(bin 0)"), ("digit dec", "digit (via)"), ("digit dec", "ever ordered"),
            ("(nearest 2 3 8) (nearest 2 3)", "(nearest 2 3 8) (nearest 2 3 5)"),
        ]:
            self.assertIn(before, EXAMPLE + ROUTES)
            with self.subTest(after=after), self.assertRaises(ValueError):
                parse((EXAMPLE + ROUTES).replace(before, after))
