"""Check the tags on every admitted ruler, without choosing new ones."""
from collections import Counter
from fractions import Fraction
from itertools import combinations

from .calibration import budget, damaged, experiment, ledger
from .precision import tables
from .review import array, ensure, fields, integers, review_code


def check_error(trial, tolerance):
    """Test every change of either step function, including multiplicities."""
    p = trial.length
    for actual, (curve,) in zip(trial.rulers, trial.targets, strict=True):
        a, b = Counter(actual.keys), Counter(curve)
        i = j = 0
        for tick in sorted(a.keys() | b.keys()):
            i += a[tick]
            j += b[tick]
            ensure(abs(i*len(curve)-j*p) <= tolerance*p*len(curve),
                   "a later label exceeds the promised error")
    # Distinct minima witness a gap of at least 1/p just past the
    # earlier minimum. Below half that gap, no two may share an answer.
    m = len(trial.rulers)
    ensure(len({r.keys[0] for r in trial.rulers}) == m, "indistinct lap minima")
    ensure(len(set(trial.targets)) == (m if 2*tolerance*p < 1 else 1),
           "wrong number of approximate answers")


def review_damage(trial, result):
    """Check every decoder input. Refute a smaller alphabet by a clique or tree."""
    from .damage import rows

    vertices = rows(trial)
    code = integers(result["code"], len(vertices))
    ensure(set(code) == set(range(len(set(code)))), "noncanonical tag alphabet")
    replies = {}
    for ((word, target), tag) in zip(vertices, code, strict=True):
        for j, count in enumerate(word):
            ensure(replies.setdefault((j, count, tag), target) == target,
                   "ambiguous surviving band and mark")
    bits = max(code).bit_length()
    capacity = 1 << (bits-1) if bits else 0
    bound = result["bound"]

    def conflict(i, j):
        (a, x), (b, y) = vertices[i], vertices[j]
        return x != y and any(a[k] == b[k] for k in range(len(a)))

    if "clique" in bound:
        fields(bound, "clique")
        clique = integers(bound["clique"])
        ensure(len(clique) > capacity and all(0 <= k < len(vertices) for k in clique)
               and all(conflict(i, j) for i,j in combinations(clique, 2)),
               "missing pairwise conflicts at the lower width")
    else:
        fields(bound, "tree")

        def check_node(node, assigned):
            # A new tag name is interchangeable with all unused names. Every
            # old legal name and the first fresh one must have a child.
            v, children = array(node, 2)
            ensure(type(v) is int and 0 <= v < len(vertices) and v not in assigned,
                   "invalid refutation vertex")
            blocked = {c for j,c in assigned.items() if conflict(v, j)}
            k = min(capacity, max(assigned.values(), default=-1)+2)
            legal = [c for c in range(k) if c not in blocked]
            array(children, len(legal))
            for c, child in zip(legal, children, strict=True):
                check_node(child, {**assigned, v: c})

        check_node(bound["tree"], {})
    return bits


def check(data, req, result):
    trial = experiment(data, req)
    if req.questions[0][0] == "within":
        check_error(trial, Fraction(req.questions[0][1]))
    limit = budget(req)
    if damaged(req.operation[1]):
        fields(result, "kind", "cost", "bits", "code", "bound")
        need = review_damage(trial, result)
    else:
        fields(result, "kind", "cost", "bits", "blocks")
        groups = list(tables(trial.words, trial.targets))
        blocks = array(result["blocks"], len(groups))
        need = max(review_code(t, b, limit) for t,b in zip(groups, blocks, strict=True))
    ensure(result["kind"] == "ruler", "expected a ruler agreement")
    cost = ledger(trial, req, result.get("code"))
    fields(result["cost"], *cost)
    ensure(all(type(result["cost"][k]) is int and result["cost"][k] == v
               for k,v in cost.items()), "incorrect ruler costs")
    ensure(type(result["bits"]) is int and result["bits"] == need, "wrong ruler price")
    return limit is None or need <= limit
