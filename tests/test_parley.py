"""Independent checks for the arithmetic and supervision of studies."""
import itertools
import json
from pathlib import Path
import subprocess
import sys
import unittest

from parley.__main__ import run
from parley.arithmetic import anonymous, check_anonymous
from parley.material import load
from parley.arithmetic import mean_bounds
from parley.syntax import parse

EXAMPLES = Path("parley/examples")


# Reconstruct the support independently. Meet halfway, using reversibility
# of a flip whose facilitation does not depend on its own initial bit.
def support():
    edges = [(i, i+(1 if i%4 != 3 else -3)) for i in range(12)]
    vertical = [(i, i+4) for i in range(8)]
    diagonal = [(i, j+4) for i, j in edges[:8]]
    neighbors = [{j if i == a else i for i, j in edges+vertical if a in (i,j)}
                 for a in range(12)]

    def halves(targets):
        result = [[122]]
        for n in targets:
            def step(p):
                s = p[-1]
                for i, ns in enumerate(neighbors):
                    v = s ^ (1 << i)
                    if v.bit_count() == n and any((s >> j) & 1 for j in ns):
                        yield p+[v]
            result = [q for p in result for q in step(p)]
        return result

    def record(s):
        sizes = [(s >> i) & 1 for i in range(12)]
        return ([sum(sizes[i:i+4]) for i in (0,4,8)] +
                [sum(sizes[i] == sizes[j] for i,j in contacts)
                 for contacts in (edges,vertical,diagonal)])
    reference = list(map(record, (122,1146,1274,1146,1658,634,122)))
    left, right = halves([6,7,6]), halves([6,7,6])
    all_paths = [a+b[-2::-1] for a in left for b in right if a[-1] == b[-1]]
    # The halves already fix N. Count H directly against the published table.
    optical = [p for p in all_paths if [sum(record(s)[3:5]) for s in p] == [8,7,9,7,8,7,8]]
    return all_paths, optical, [p for p in all_paths if list(map(record,p)) == reference]


class Parley(unittest.TestCase):
    def test_public_study(self):
        source = Path("site/library/latch.lisp").read_text()
        for page in ("site/index.html", "site/library/index.html"):
            self.assertIn(f"<code>{source.strip()}</code>", Path(page).read_text())
        [record], ok = run(parse(source), quiet=True)
        self.assertTrue(ok)
        [request] = record["requests"]
        self.assertEqual(request["verdict"], "met")
        # Read sites 8, 9 and 10. Only 9 is large when the mark first appears.
        self.assertEqual(request["evidence"]["plans"],
                         [{"mask": (1 << 8) | (1 << 9) | (1 << 10), "on": [[0, 1 << 9]]}])

    def test_material(self):
        paths, eight, four = support()
        for expected, record in ((paths, "strain"), (eight, "optical"), (four, "rows+bonds")):
            data = load("astra", record, "exact")
            self.assertEqual(sorted(expected), sorted(map(list, data.paths)))
            for s in set(itertools.chain(*expected)):
                self.assertEqual(s in data.ordered, (s ^ 1445).bit_count() in (0,1,2,10,11,12))
        self.assertEqual([len(four),len(eight),len(paths)], [4,8,973])
        self.assertEqual(data.uphill, (39,)*4)
        self.assertEqual(load("astra","gates","exact").paths, (data.paths[3],))
        self.assertEqual(load("home","gates","exact").paths, load("home","rows+bonds","exact").paths)
        self.assertEqual(len(load("home","gates","exact").paths), 4)

    def test_optical(self):
        data = load("astra", "optical", "exact")
        self.assertEqual(sorted(data.uphill), [33,39,39,39,39,39,45,51])
        first = data.scores(("first", "ordered"))
        self.assertEqual(sorted(first), [-1,-1,1,1,1,1,5,5])
        for p, t in zip(data.paths, first):
            self.assertEqual(t, next((i for i,s in enumerate(p) if (s >> 8) & 7 == 2), -1))
            self.assertEqual(t, next((i for i,s in enumerate(p) if i%2 and (s >> 9) & 1), -1))
        studies = parse((EXAMPLES/"optical.lisp").read_text())
        report, passed = run(studies, quiet=True)
        self.assertTrue(passed)
        self.assertTrue(run(studies, json.loads(json.dumps(report)), quiet=True)[1])
        before, after = [r["requests"] for r in report]
        self.assertEqual([r["verdict"] for r in before], ["met","met"])
        self.assertEqual([r["verdict"] for r in after], ["unmet","met","met","met","met"])
        self.assertEqual([after[i]["evidence"]["plans"][0]["mask"] for i in (1,3,4)],
                         [7 << 8, 1 << 9, 1 << 9])

    def test_every_boolean_score(self):
        paths = load("astra","rows+bonds","exact").paths
        for q in itertools.product([0,1], repeat=4):
            result = anonymous(paths,q)
            self.assertTrue(check_anonymous(paths,q,result))
            self.assertEqual(result[0] == "formula", q[0]+q[3] == q[1]+q[2])

    def test_both_circuits(self):
        data = load("astra","strain","exact")
        first = data.scores(("first","ordered"))
        self.assertEqual(sum(t >= 0 for t in first), 287)
        for p,t in zip(data.paths,first):
            self.assertEqual(t, next((i for i,s in enumerate(p)
                                      if i%2 and (s & 1445).bit_count() == 1), -1))
            self.assertEqual(t, next((i for i,s in enumerate(p)
                                      if (s & 1445).bit_count() == (s & 2560).bit_count() == 1), -1))

    def test_replay(self):
        script = (EXAMPLES/"reunion.lisp").read_text()
        studies = parse(script)
        report, passed = run(studies,quiet=True)
        self.assertTrue(passed)
        for entry, sizes in zip(report, [[2,1],[8,6,6]]):
            plans = [r["evidence"]["plans"] for r in entry["requests"] if "(design" in r["claim"]]
            self.assertEqual([p[0]["mask"].bit_count() for p in plans],sizes)
        self.assertTrue(run(studies,json.loads(json.dumps(report)),quiet=True)[1])
        strict = parse(script.replace("(ask ", "(require ", 1))
        self.assertFalse(run(strict,report,quiet=True)[1])
        for i,key in [(0,"terms"),(1,"difference"),(2,"bound"),(2,"plans")]:
            bad = json.loads(json.dumps(report))
            bad[0]["requests"][i]["evidence"][key] = []
            with self.assertRaises(ValueError):
                run(studies,bad,quiet=True)
        bad = json.loads(json.dumps(report))
        bad[0]["requests"][2]["evidence"]["plans"][0]["on"] = []
        with self.assertRaises(ValueError):
            run(studies,bad,quiet=True)

    def test_weights(self):
        study = parse((EXAMPLES/"thermal.lisp").read_text())
        report,_ = run(study,quiet=True)
        terms = report[0]["requests"][0]["evidence"]["terms"]
        lo,hi = mean_bounds(terms)
        self.assertLess(hi-lo, 1e-16)
        self.assertEqual(sum(t[1] for t in terms),287)
        self.assertFalse(lo <= 287/973 <= hi)
        terms[0][1] += 1
        with self.assertRaises(ValueError):
            run(study,report,quiet=True)

    def test_when_the_published_census_agrees(self):
        data = load("astra", "rows+bonds", "exact")
        counts = (12, 18, 24, 13)
        events = ["open","ordered"] + [("large",str(i)) for i in range(12)]
        # Close under conjunction of every admissible single reading.
        subsets = {tuple(range(4))}
        for t, event in itertools.product(range(7), events):
            answers = data.scores(("at",str(t),event))
            subsets |= {tuple(i for i in group if answers[i]) for group in subsets}
        subsets.discard(())
        self.assertEqual(sorted(map(len,subsets)), [1]*4+[2]*4+[4])
        scores = [("first",), ("ever",), ("visits",)] + [("at",str(t)) for t in range(7)]
        for kind, event in itertools.product(scores, events):
            values = data.scores((*kind,event))
            for group in subsets:
                total = sum(counts[i] for i in group)
                change = sum(values[i]*(len(group)*counts[i]-total) for i in group)
                self.assertEqual(change == 0, len({values[i] for i in group}) == 1)
        # Drop just h3. This restriction is outside the admission language.
        self.assertNotIn((0,1,2), subsets)
        self.assertEqual(3*counts[1], sum(counts[:3]))

    def test_explicit_ingredients(self):
        source = (EXAMPLES/"refused.lisp").read_text()
        for part in ("(admit astra rows+bonds)", "(weigh any)", "(apparatus exact)",
                     "(forget labels)", "(ever ordered)", "("):
            with self.assertRaises(ValueError):
                parse(source.replace(part,"",1))
        for op in ("(latch 12)", "(latch 2 2)", "(read /etc)", "(mean)"):
            with self.assertRaises(ValueError):
                parse(source.replace("(forget labels)",op).replace("ever","first"))
        self.assertEqual(subprocess.run([sys.executable,"-m","parley", EXAMPLES/"refused.lisp"],
                                        capture_output=True).returncode, 1)
