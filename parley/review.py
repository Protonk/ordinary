"""Review proposed evidence against trusted observations. No design or elimination."""
from fractions import Fraction
from . import arithmetic as a
from .futures import tables
from .semantics import latch_inputs


def ensure(condition, message):
    if not condition:
        raise ValueError("invalid evidence, " + message)


def fields(record, *names):
    ensure(isinstance(record, dict) and record.keys() == set(names),
           "expected exactly " + ", ".join(names))


def array(items, length=None):
    ensure(isinstance(items, list) and (length is None or len(items) == length), "unexpected array")
    return items


def integers(items, length=None):
    ensure(all(type(x) is int for x in array(items, length)), "expected integer entries")
    return items


def prefixes(pair):
    for p in array(pair, 2):
        integers(p, 2)
    return pair


def review_latch(data, req, result):
    aux, mask = latch_inputs(req.operation)
    hit = data.test(req.questions[0][-1])
    design = req.mode == "design"
    if result["kind"] == "collision":
        fields(result, "kind", "pair")
        ensure(not design, "a single collision cannot defeat all designs")
        diff = a.collision_mask(data.paths, hit, aux, prefixes(result["pair"]))
        ensure(not diff & mask, "different latch inputs")
        return False
    fields(result, "kind", "plans", "bound")
    ensure(result["kind"] == "latch" and array(result["plans"]), "expected a detector")
    for pair in array(result["bound"]):
        prefixes(pair)
    for plan in result["plans"]:
        fields(plan, "mask", "on")
        ensure(type(plan["mask"]) is int, "expected an integer mask")
    size = result["plans"][0]["mask"].bit_count()
    if design:
        ensure(a.lower_bound(data.paths, hit, aux, result["bound"], size), "missing lower bound")
    else:
        ensure(len(result["plans"]) == 1 and not result["bound"], "unexpected designs")
    levels = {a.side(aux, t, s) for path in data.paths for t,s in enumerate(path)}
    used = set()
    for plan in result["plans"]:
        m = plan["mask"]
        ensure(0 <= m < 4096 and m.bit_count() == size and (design or m == mask), "different taps")
        ensure(m not in used, "repeated design")
        used.add(m)
        on = set()
        for pair in array(plan["on"]):
            d, value = integers(pair, 2)
            # The report prints only tapped bits. Never discard bits in translation.
            ensure(d in levels and value & m == value, "trigger outside the instrument's inputs")
            ensure((d, value) not in on, "repeated trigger")
            on.add((d, value))
        ensure(a.check_rule(data.paths, hit, aux, m, on), "wrong firing time")
    return True


def review_mean(data, values, result):
    fields(result, "kind", "terms", *(["difference"] if data.seeds else []))
    ensure(result["kind"] == "mean", "expected weights")
    # Check each coefficient by grouping whole paths, without evaluating exp.
    groups = {}
    for e, v in zip(data.uphill, values, strict=True):
        groups.setdefault(e, []).append(v)
    expected = [[e, sum(g), len(g)] for e,g in sorted(groups.items())]
    for term in array(result["terms"]):
        integers(term, 3)
    ensure(result["terms"] == expected, "wrong thermal polynomial")
    if not data.seeds:
        return True
    total = sum(data.seeds)
    ensure(total > 0 and len(groups) == 1, "undefined seed comparison")
    d = integers(result["difference"], len(values))
    ensure(all(n == len(values)*s - total
           for n,s in zip(d, data.seeds, strict=True)), "wrong signed measure")
    return sum(n*v for n,v in zip(d, values)) == 0


def review(data, req, result):
    ensure(isinstance(result, dict) and "kind" in result, "missing evidence kind")
    op = req.operation[0]
    if op == "ruler":
        from .check_rulers import check
        return check(data, req, result)
    if op == "precision":
        from .check_precision import check
        return check(data, req, result)
    if op == "carry":
        from .check_carry import check
        return check(data, req, result)
    if op == "keep":
        if isinstance(req.operation[1], tuple):
            return review_returns(data, req, result)
        return review_memory(data, req, result)
    if op == "latch":
        return review_latch(data, req, result)
    values = data.scores(req.questions[0])
    if op == "mean":
        return review_mean(data, values, result)
    ensure(op == "forget", "unknown operation")
    kind = result["kind"]
    if kind == "formula":
        fields(result, "kind", "terms")
        for term in array(result["terms"]):
            t, s, c = array(term, 3)
            integers([t, s])
            ensure(isinstance(c, str), "expected a rational coefficient")
        terms = {(t,s): Fraction(c) for t,s,c in result["terms"]}
        ensure(all(c == str(terms[t,s]) for t,s,c in result["terms"]), "noncanonical coefficient")
        ensure(len(terms) == len(result["terms"]), "repeated term")
        ensure(all(0 <= t <= 6 and any(p[t] == s for p in data.paths) for t,s in terms), "unknown cell")
    else:
        ensure(kind == "exchange", "expected a formula or an exchange")
        fields(result, "kind", "difference")
        for term in array(result["difference"]):
            integers(term, 2)
        terms = dict(result["difference"])
        ensure(len(terms) == len(result["difference"]), "repeated path")
    ensure(a.check_anonymous(data.paths, values, (kind, terms)), "record or answer mismatch")
    return kind == "formula"


def split(blocks, col):
    """A second representation of a partition, independent of the code labels."""
    parts = []
    for block in blocks:
        buckets = {}
        for i in block:
            buckets.setdefault(col[i], set()).add(i)
        parts.extend(map(frozenset, buckets.values()))
    return frozenset(parts)


def review_offers(table, block, budget):
    """Verify attainability, no domination and coverage of every possible trade."""
    n = len(table.past)
    choices = []
    for offer in array(block["offers"]):
        fields(offer, "code", "columns")
        code, cols = integers(offer["code"], n), integers(offer["columns"])
        ensure(all(-1 <= x < 2**budget for x in code), "tag out of range")
        ensure(cols and cols == sorted(set(cols)) and all(0 <= i < len(table.columns) for i in cols),
               "bad future demand")
        ensure(any(x >= 0 for x in code), "empty admission")
        answers = {}
        for i, tag in enumerate(code):
            if tag == -1:
                continue
            signature = tuple(table.columns[j][i] for j in cols)
            ensure(answers.setdefault(tag, signature) == signature, "indistinguishable pasts")
        choices.append((set(cols), n - code.count(-1)))
    for i, (cols,k) in enumerate(choices):
        ensure(not any(cols <= sup and k <= m for j,(sup,m) in enumerate(choices) if i != j),
               "dominated offer")

    # A receipt lists how to construct each partition from an earlier partition
    # and a single future column. Closure proves none are missing by induction.
    partitions = [frozenset([frozenset(range(n))])]
    for edge in array(block["cover"]):
        parent, j = integers(edge, 2)
        ensure(0 <= parent < len(partitions) and 0 <= j < len(table.columns), "bad partition edge")
        partitions.append(split(partitions[parent], table.columns[j]))
    known = set(partitions)
    ensure(len(known) == len(partitions), "duplicate partition")
    for part in partitions:
        preserved = set()
        for j, col in enumerate(table.columns):
            child = split(part, col)
            ensure(child in known, "incomplete partition cover")
            if child == part:
                preserved.add(j)
        # One tag cannot cover two different answer vectors.
        upper = sum(sorted(map(len, part), reverse=True)[:2**budget])
        if preserved:
            ensure(any(preserved <= cols and upper <= k for cols,k in choices), "missing offer")


def review_code(table, block, budget):
    """Distinct answer vectors give a lower bound. The code must attain it."""
    signatures = [tuple(col[i] for col in table.columns) for i in range(len(table.past))]
    n = len(set(signatures))
    need = (n-1).bit_length()
    short = budget is not None and budget < need
    fields(block, "state", "code", *(["offers", "cover"] if short else []))
    if isinstance(table.state, tuple):
        ensure(tuple(integers(block["state"])) == table.state, "different transmitted number")
    else:
        ensure(type(block["state"]) is int and table.state == block["state"], "different surviving state")
    code = integers(block["code"], len(signatures))
    ensure(set(code) == set(range(n)), "wrong tag count")
    ensure(len(set(zip(code, signatures))) == n, "tags lose an answer")
    if short:
        review_offers(table, block, budget)
    return need


def review_memory(data, req, result):
    fields(result, "kind", "cut", "bits", "blocks")
    integers([result["cut"], result["bits"]])
    ensure(result["kind"] == "memory" and result["cut"] == int(req.operation[1]), "different cut")
    budget = None if req.mode == "design" else int(req.operation[2])
    bits = 0
    for table, block in zip(tables(data, req), array(result["blocks"]), strict=True):
        bits = max(bits, review_code(table, block, budget))
    ensure(bits == result["bits"], "wrong memory price")
    return budget is None or budget >= bits


def compare_classes(hit, clear, p):
    """Compare (1 + hit/clear)^p with 2 by the positive binomial series.

    A partial sum bounds the total below. Successive term ratios decrease,
    so a geometric tail bounds it above. Stop as soon as either decides.
    """
    ensure(hit > 0 and clear > 0 and p > 0, "expected two nonempty classes")
    partial = term = Fraction(1)
    for j in range(p):
        ratio = Fraction((p-j)*hit, (j+1)*clear)
        if ratio < 1 and partial + term*ratio/(1-ratio) < 2:
            return -1
        term *= ratio
        partial += term
        if partial >= 2:
            return int(partial > 2 or j+1 < p)
    return -1


def compare_thermal(terms, p):
    """Use the clock experiment's reciprocal exponential bounds on each rate."""
    from experiments.certificate import weights
    # Exact coefficient ratios include the half-mass tie.
    _, hits, total = terms[0]
    if all(n*total == d*hits for _, n, d in terms):
        return compare_classes(hits, total-hits, p)
    hit_lo = hit_hi = clear_lo = clear_hi = 0
    for u, n, d in terms:
        ensure(0 <= u < 42*18, "exponent outside the independent rate bounds")
        lo, hi = weights(u, 18)
        hit_lo += n*lo
        hit_hi += n*hi
        clear_lo += (d-n)*lo
        clear_hi += (d-n)*hi
    lower = compare_classes(hit_lo, clear_hi, p)
    upper = compare_classes(hit_hi, clear_lo, p)
    ensure(lower == upper, "independent bounds cannot resolve the thermal comparison")
    return lower


def review_returns(data, req, result):
    """An independent two-by-two table at the cut, including empty words."""
    p, f = map(int, req.operation[1][1:])
    r = len(data.paths)
    scores = data.scores(req.questions[0])
    clear = [i for i,x in enumerate(scores) if not x]
    b = len(clear)
    initial = int(data.test(req.questions[0][-1])(data.paths[0][0]))
    expected = ["kind", "past", "future", "letters", "silent", "initial", "bits"]
    if req.weights == "thermal":
        expected.append("thermal")
    integers([result[k] for k in ("past", "future", "letters", "initial", "bits")])
    integers(result["silent"])
    ensure(all(path[0] == path[-1] == data.paths[0][0] for path in data.paths), "not closed")
    ensure((result["kind"], result["past"], result["future"], result["letters"],
            result["silent"], result["initial"]) == ("returns", p, f, r, clear, initial),
           "different repeated paths")
    if req.weights == "thermal":
        review_mean(data, scores, {"kind": "mean", "terms": result["thermal"]})
    past = sorted(set(scores)) if p else [initial]
    future = sorted(set(scores)) if f else [initial]
    # Every reachable flag can be repeated, and OR produces no new flags.
    answers = {tuple(x | y for y in future) for x in past}
    need = (len(answers)-1).bit_length()
    ensure(result["bits"] == need, "wrong repeated price")
    if not need or req.mode == "design" or int(req.operation[2]):
        fields(result, *expected)
        return True
    fields(result, *expected, "offers", "tied")
    # A silent future forces all retained pasts into one flag class. Any
    # maximizing class is a valid witness, even on an exact tie.
    cmp = (compare_thermal(result["thermal"], p) if req.weights == "thermal"
           else compare_classes(r-b, b, p))
    ensure(type(result["tied"]) is int and result["tied"] == int(cmp == 0), "wrong tie")
    offers = array(result["offers"], 1 + int(1 in future))
    winner, scope = array(offers[0], 2)
    ensure(scope == "all" and ((winner == "hit" and cmp >= 0) or (winner == "clear" and cmp <= 0)),
           "wrong return bargain")
    ensure(offers[1:] == ([["all", "hit"]] if 1 in future else []), "wrong future concession")
    return False
