"""Propose finite evidence. Neither CLI policy nor source text enters a calculation."""
from collections import Counter
from . import arithmetic as a
from . import futures


def latch_inputs(op):
    args = op[1:]
    kind = "bare"
    if args and args[0] in ("odd", "population", "clock"):
        kind, *args = args
    return kind, sum(1 << int(i) for i in args)


def latch(data, request):
    aux, mask = latch_inputs(request.operation)
    hit = data.test(request.questions[0][-1])
    c = {diff: [list(left), list(right)]
         for diff, (left, right) in a.conflicts(data.paths, hit, aux).items()}
    bound = []
    if request.mode == "design":
        masks = a.choose(c)
        packed = a.packing(c, masks[0].bit_count())
        bound = [c[z] for z in (c if packed is None else packed)]
    else:
        for diff, pair in c.items():
            if not diff & mask:
                return {"kind": "collision", "pair": pair}
        masks = [mask]
    plans = [{"mask": m, "on": sorted(map(list, a.synthesize(data.paths, hit, aux, m)))}
             for m in masks]
    return {"kind": "latch", "plans": plans, "bound": bound}


def price(data, values):
    # All paths have six accepted proposals. The factor 18^(-6) cancels.
    # Terms are [exponent, score sum, multiplicity] with z = exp(-1/18).
    numer = Counter()
    for exponent, value in zip(data.uphill, values, strict=True):
        numer[exponent] += value
    denom = Counter(data.uphill)
    terms = [[e, numer[e], count] for e, count in sorted(denom.items())]
    evidence = {"kind": "mean", "terms": terms}
    if data.seeds:
        # This backend only admits the equal-cost four-word bridge.
        size = len(values)
        total = sum(data.seeds)
        if not total or len(terms) != 1:
            raise ValueError("seed comparison needs a nonempty, equal-cost bridge")
        evidence["difference"] = [size*n-total for n in data.seeds]
    return evidence


def solve(data, request):
    if request.operation[0] == "ruler":
        from .calibration import plan
        return plan(data, request)
    if request.operation[0] == "precision":
        from .precision import plan
        return plan(data, request)
    if request.operation[0] == "carry":
        from .carry import plan
        return plan(data, request)
    if request.operation[0] == "keep":
        if isinstance(request.operation[1], tuple):
            target = None
            if request.weights == "thermal":
                target = price(data, data.scores(request.questions[0]))["terms"]
            return futures.returns(data, request, target)
        return futures.plan(data, request)
    if request.operation[0] == "latch":
        return latch(data, request)
    values = data.scores(request.questions[0])
    if request.operation[0] == "mean":
        return price(data, values)
    kind, result = a.anonymous(data.paths, values)
    if kind == "formula":
        return {"kind": kind, "terms": [[t,s,str(c)] for (t,s),c in sorted(result.items())]}
    return {"kind": kind, "difference": sorted(map(list, result.items()))}
