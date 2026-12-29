"""Check a chain of updates without solving for any of them."""
from fractions import Fraction

from .arithmetic import mean_bounds
from .carry import stages, value
from .review import array, ensure, fields, integers


def lookup(cases, update):
    if "pair" in update:
        fields(update, "pair")
        a, b = integers(update["pair"], 2)
        ensure(0 <= a < len(cases) and 0 <= b < len(cases), "absent paths")
        ensure(cases[a][0] == cases[b][0] and cases[a][1] != cases[b][1],
               "no disagreement at this cut")
        return False
    fields(update, "table")
    rule = {}
    for row in array(update["table"]):
        k, v = array(row, 2)
        key = tuple(integers(k))
        ensure(key not in rule, "repeated input")
        rule[key] = tuple(integers(v))
    ensure(rule.keys() == {k for k,_,_ in cases}, "extra or missing input")
    ensure(all(rule[k] == v for k,v,_ in cases), "wrong registration")
    return True


def population(domain, previous, mark, hold, update):
    width = len(value(previous, 0)) + 1
    height = len(value(mark, 0))
    if "difference" in update:
        fields(update, "difference", "field")
        j = update["field"]
        ensure(type(j) is int and 0 <= j < height, "unknown output field")
        diff = {}
        for row in array(update["difference"]):
            x, n = integers(row, 2)
            ensure(x in domain and n and x not in diff, "invalid population")
            diff[x] = n
        # Check the two populations on all old totals including mass.
        for i in range(width):
            ensure(sum(n*((1,) + value(previous, x))[i] for x,n in diff.items()) == 0,
                   "different retained totals")
        # Check an actual separation at the bath temperature, even when
        # two formal coefficients have opposite signs. W is common and positive.
        delta = {0: sum(n*value(mark, x+a)[j] for x,n in diff.items() for a in (-1,1))}
        for p, c in hold:
            delta[p] = delta.get(p, 0) + c*sum(n*value(mark, x)[j] for x,n in diff.items())
        lo, hi = mean_bounds([(p,n,int(p == 0)) for p,n in delta.items()])
        ensure(lo > 0 or hi < 0, "no certified difference after continuation")
        return False
    fields(update, "forms")
    for j, forms in enumerate(array(update["forms"], height)):
        for i, row in enumerate(array(forms, 2 if hold else 1)):
            array(row, width)
            ensure(all(type(c) is str and str(Fraction(c)) == c for c in row),
                   "expected canonical rational coefficients")
            v = tuple(map(Fraction, row))
            for x in domain:
                got = sum(c*a for c,a in zip(v, (1,) + value(previous, x), strict=True))
                wanted = value(mark, x)[j] if i else value(mark, x-1)[j] + value(mark, x+1)[j]
                ensure(got == wanted, "wrong mean on a point mass")
    return True


def check(data, req, result):
    fields(result, "kind", "steps")
    ensure(result["kind"] == "carry", "expected successive registrations")
    steps = array(result["steps"])
    for i, (_, inputs) in enumerate(stages(data, req)):
        ensure(i < len(steps) and isinstance(steps[i], dict), "missing update")
        passed = (population(*inputs, steps[i]) if req.weights == "thermal"
                  else lookup(inputs, steps[i]))
        if not passed:
            ensure(len(steps) == i+1, "continued through a failed cut")
            return False
    ensure(len(steps) == len(req.questions), "extra registration")
    return True
