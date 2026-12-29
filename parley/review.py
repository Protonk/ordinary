"""Review proposed evidence against trusted observations. No design or elimination."""
from fractions import Fraction
from . import arithmetic as a
from .semantics import latch_inputs


def ensure(condition, message):
    if not condition:
        raise ValueError("invalid evidence, " + message)


def review_latch(data, req, result):
    aux, mask = latch_inputs(req.operation)
    hit = data.test(req.questions[0][-1])
    design = req.mode == "design"
    if result["kind"] == "collision":
        ensure(not design, "a single collision cannot defeat all designs")
        diff = a.collision_mask(data.paths, hit, aux, result["pair"])
        ensure(not diff & mask, "different latch inputs")
        return False
    ensure(result["kind"] == "latch" and result["plans"], "expected a detector")
    size = result["plans"][0]["mask"].bit_count()
    if design:
        ensure(a.lower_bound(data.paths, hit, aux, result["bound"], size), "missing lower bound")
    else:
        ensure(len(result["plans"]) == 1 and not result["bound"], "unexpected designs")
    for plan in result["plans"]:
        m = plan["mask"]
        ensure(0 <= m < 4096 and m.bit_count() == size and (design or m == mask), "different taps")
        on = set(map(tuple, plan["on"]))
        ensure(a.check_rule(data.paths, hit, aux, m, on), "wrong firing time")
    return True


def review_mean(data, values, result):
    ensure(result["kind"] == "mean", "expected weights")
    # Check each coefficient by grouping whole paths, without evaluating exp.
    groups = {}
    for e, v in zip(data.uphill, values, strict=True):
        groups.setdefault(e, []).append(v)
    expected = [[e, sum(g), len(g)] for e,g in sorted(groups.items())]
    ensure(result["terms"] == expected, "wrong thermal polynomial")
    if not data.seeds:
        ensure("difference" not in result, "unexpected census")
        return True
    total = sum(data.seeds)
    ensure(total > 0 and len(groups) == 1, "undefined seed comparison")
    d = result["difference"]
    ensure(len(d) == len(values) and all(n == len(values)*s - total
           for n,s in zip(d, data.seeds, strict=True)), "wrong signed measure")
    return sum(n*v for n,v in zip(d, values)) == 0


def review(data, req, result):
    op = req.operation[0]
    if op == "latch":
        return review_latch(data, req, result)
    values = data.scores(req.questions[0])
    if op == "mean":
        return review_mean(data, values, result)
    ensure(op == "forget", "unknown operation")
    kind = result["kind"]
    if kind == "formula":
        terms = {(t,s): Fraction(c) for t,s,c in result["terms"]}
        ensure(all(c == str(terms[t,s]) for t,s,c in result["terms"]), "noncanonical coefficient")
        ensure(len(terms) == len(result["terms"]), "repeated term")
        ensure(all(0 <= t <= 6 and any(p[t] == s for p in data.paths) for t,s in terms), "unknown cell")
    else:
        ensure(kind == "exchange", "expected a formula or an exchange")
        terms = dict(result["difference"])
        ensure(len(terms) == len(result["difference"]), "repeated path")
    ensure(a.check_anonymous(data.paths, values, (kind, terms)), "record or answer mismatch")
    return kind == "formula"
