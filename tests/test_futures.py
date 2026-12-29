"""Exhaustive controls on past selection, requested futures and code books."""
from copy import deepcopy
from contextlib import redirect_stdout
from io import StringIO
from itertools import combinations, product
from pathlib import Path
import json
import subprocess
import unittest

from parley.__main__ import run
from parley.agreement import agree
from parley.futures import Table, offers, tables
from parley.material import load
from parley.review import review
from parley.semantics import solve
from parley.syntax import parse


def subsets(items):
    for size in range(len(items)+1):
        yield from combinations(items, size)


def brute(table, budget):
    # Try each restricted population with every possible assignment of tags.
    possible = set()
    for rows in subsets(range(len(table.past))):
        for tags in product(range(2**budget), repeat=len(rows)):
            testable = frozenset(j for j, col in enumerate(table.columns)
                                 if all(x != y or col[i] == col[k]
                                        for i,x in zip(rows,tags) for k,y in zip(rows,tags)))
            if rows and testable:
                possible.add((testable,len(rows)))
    return {(cols,n) for cols,n in possible
            if not any(cols <= more and n <= m and (cols,n) != (more,m) for more,m in possible)}


def summary(plans):
    return {(frozenset(p["columns"]), len(p["code"])-p["code"].count(-1)) for p in plans}


def study(body, record="rows+bonds"):
    return parse(f"(study test (admit astra {record}) (weigh any) (apparatus exact) {body})")[0]


class Futures(unittest.TestCase):
    def test_default_report_distinguishes_opposite_ties(self):
        script = [study("(ask (keep 4 0) (ever ordered))")]
        records, _ = run(script, quiet=True)
        offer = records[0]["requests"][0]["evidence"]["blocks"][0]["offers"][0]
        for i in (0,1):
            out = StringIO()
            with redirect_stdout(out):
                run(script, records)
            self.assertIn(f"Exclude rows {1-i}", out.getvalue())
            self.assertIn(f"No mark on rows {i}", out.getvalue())
            self.assertIn("(122 1146 1274 1146 1658)", out.getvalue())
            write, read = agree(script[0], records[0], 0, {1658:0})
            self.assertEqual(read(1658,0,(1146,122),("ever","ordered")), 1-i)
            paths = [(122,634,762,634,1658),(122,1146,1274,1146,1658)]
            self.assertEqual(write(paths[i]), 0)
            with self.assertRaises(ValueError):
                write(paths[1-i])
            offer["code"].reverse()
            # A later receipt edit cannot repurpose this reader.
            self.assertEqual(read(1658,0,(1146,122),("ever","ordered")), 1-i)

    def test_no_empty_promises(self):
        script = [study("(ask (keep 6 0) (ever ordered))")]
        records, _ = run(script, quiet=True)
        plans = records[0]["requests"][0]["evidence"]["blocks"][0]["offers"]
        self.assertEqual(summary(plans), {(frozenset([0]),3)})
        plans.append({"code":[0]*4, "columns":[]})
        with self.assertRaises(ValueError):
            run(script, records, quiet=True)
        s = study("(require (keep 4 0) (when (at 5 ordered) (ever ordered)))","strain")
        out = StringIO()
        with redirect_stdout(out):
            self.assertTrue(run([s])[1])
        self.assertIn("No question applies at 13 of 18 states", out.getvalue())

    def test_every_request_has_its_own_writer(self):
        s = study("""(require (keep 6 1) (at 1 ordered))
                  (require (keep 6 1) (at 5 ordered))
                  (require (keep 6 1) (at 1 ordered) (at 5 ordered))""")
        out = StringIO()
        with redirect_stdout(out):
            receipt, valid = run([s])
        self.assertFalse(valid)
        self.assertEqual([q["evidence"]["bits"] for q in receipt[0]["requests"]], [1,1,2])
        self.assertIn("Only questions in one request share a mark", out.getvalue())

    def test_tradeoff(self):
        studies = parse(Path("parley/examples/futures.lisp").read_text())
        report, valid = run(studies, quiet=True)
        self.assertTrue(valid)
        self.assertEqual([r["evidence"]["bits"] for r in report[0]["requests"]], [1,0,1,2,2])
        data = load("astra","rows+bonds","exact")
        for i in (0,4):
            req = studies[0].requests[i]
            tab, = tables(data,req)
            plans = report[0]["requests"][i]["evidence"]["blocks"][0]["offers"]
            self.assertEqual(summary(plans),brute(tab,int(req.operation[2])))
            for number, plan in enumerate(plans):
                write, read = agree(studies[0], report[0], i, {tab.state:number})
                for k,tag in enumerate(plan["code"]):
                    past = tab.past[k] + (tab.state,)
                    if tag == -1:
                        with self.assertRaises(ValueError):
                            write(past)
                        continue
                    self.assertEqual(write(past), tag)
                    for c,(future,q) in enumerate(tab.futures):
                        if c in plan["columns"]:
                            self.assertEqual(read(tab.state,tag,future,req.questions[q]),tab.columns[c][k])
                        else:
                            with self.assertRaises(ValueError):
                                read(tab.state,tag,future,req.questions[q])
        self.assertEqual(sorted((len(p["columns"]),4-p["code"].count(-1)) for p in plans),
                         [(1,4)]*3+[(2,3)]*2+[(3,2)])

    def test_reader_in_browser(self):
        source = Path("parley/examples/futures.lisp").read_text()
        web = json.loads(subprocess.check_output(["deno", "run", "tests/desk.mjs"]))
        self.assertEqual(len(web), 3)
        for budget, menu in enumerate(web):
            report, ok = run(parse(source.replace("(keep 6 1)", f"(keep 6 {budget})")), quiet=True)
            self.assertTrue(ok)
            block = report[0]["requests"][-1]["evidence"]["blocks"][0]
            expected = ([[4,7]] if budget == 2 else
                        sorted([n, sum(1 << j for j in js)] for js,n in summary(block["offers"])))
            self.assertEqual(sorted(menu), expected)

    def test_arbitrary_columns(self):
        for a,b in product(range(8), repeat=2):
            cols = tuple(tuple((x>>j)&1 for j in range(4)) for x in (a,b,5))
            t = Table(0,tuple(range(4)),(),cols)
            for budget in (0,1):
                deals,_ = offers(t,budget)
                self.assertEqual(summary(deals),brute(t,budget))

    def test_receipt_does_not_trust_solver(self):
        data = load("astra","rows+bonds","exact")
        req = study("(ask (keep 6 1) (at 1 ordered) (at 5 ordered) (ever ordered))").requests[0]
        result = solve(data,req)
        for key in ("cover","offers","code"):
            bad = deepcopy(result)
            bad["blocks"][0][key].pop()
            with self.assertRaises(ValueError):
                review(data,req,bad)
        bad = deepcopy(result)
        bad["blocks"][0]["offers"][0]["code"] = [0]*4
        with self.assertRaises(ValueError):
            review(data,req,bad)

    def test_all_cuts(self):
        for cut, family in product(range(7), ("astra","home")):
            data = load(family,"strain","exact")
            s, = parse(f"""(study cut (admit {family} strain) (weigh any) (apparatus exact)
                           (design (keep {cut}) (first ordered) (visits open)))""")
            record, = run([s], quiet=True)[0]
            write, read = agree(s, record, 0)
            for q in s.requests[0].questions:
                for p, score in zip(data.paths, data.scores(q)):
                    tag = write(p[:cut+1])
                    self.assertEqual(read(p[cut],tag,p[cut+1:],q),score)

    def test_unpromised_lookups_and_selection(self):
        s = study("(ask (keep 6 1) (at 1 ordered) (at 5 ordered) (ever ordered))")
        record, = run([s], quiet=True)[0]
        for bad in (None, {122:-1}, {122:True}, {122:6}, {122:1,1658:1}):
            with self.assertRaises(ValueError):
                agree(s, record, 0, bad)
        plans = record["requests"][0]["evidence"]["blocks"][0]["offers"]
        choice = next(i for i,x in enumerate(plans) if x["columns"] == [0])
        _, read = agree(s, record, 0, {122:choice})
        q = s.requests[0].questions[0]
        self.assertEqual(read(122,0,(),q), 1)
        # Tag 0 implies a visit here. It still promises only the first reading.
        for key in [(122,0,(),("ever","ordered")), (122,-1,(),q), (122,True,(),q),
                    (1658,0,(),q), (122,0,(122,),q)]:
            with self.assertRaises(ValueError):
                read(*key)
        plans[choice]["code"] = [0]*4
        with self.assertRaises(ValueError):
            agree(s, record, 0, {122:choice})

    def test_deny_lookahead_or_vacuity(self):
        with self.assertRaises(ValueError):
            study("(ask (keep 4 0) (when (at 1 ordered) (ever ordered)))")
        for script in [study("(ask (keep 4 0) (when (at 6 ordered) (ever ordered)))"),
                       study("(design (keep 3) (ever ordered))", "rows+bonds (at 6 ordered)")]:
            with self.assertRaises(ValueError):
                run([script], quiet=True)
