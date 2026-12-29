"""Review proposed evidence against trusted observations. No design or elimination."""
from fractions import Fraction
from . import arithmetic as a
from .futures import tables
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
    for offer in block["offers"]:
        code, cols = offer["code"], offer["columns"]
        ensure(len(code) == n and all(-1 <= x < 2**budget for x in code), "tag out of range")
        ensure(cols == sorted(set(cols)) and all(0 <= i < len(table.columns) for i in cols),
               "bad future demand")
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
    for parent, j in block["cover"]:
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
        ensure(any(preserved <= cols and upper <= k for cols,k in choices), "missing offer")


def review_memory(data, req, result):
    ensure(result["kind"] == "memory" and result["cut"] == int(req.operation[1]), "different cut")
    budget = None if req.mode == "design" else int(req.operation[2])
    bits = 0
    for table, block in zip(tables(data, req), result["blocks"], strict=True):
        ensure(table.state == block["state"], "different surviving state")
        code = block["code"]
        # Directly check all tags against the full table. Distinct rows are
        # a lower certificate. The code supplies the matching upper bound.
        signatures = [tuple(col[i] for col in table.columns) for i in range(len(table.past))]
        n = len(set(signatures))
        need = (n-1).bit_length()
        ensure(len(code) == len(signatures) and set(code) == set(range(n)), "wrong tag count")
        ensure(len(set(zip(code,signatures))) == n, "tags lose an answer")
        if budget is not None and budget < need:
            review_offers(table, block, budget)
        else:
            ensure("offers" not in block and "cover" not in block, "unnecessary concessions")
        bits = max(bits, need)
    ensure(bits == result["bits"], "wrong memory price")
    return budget is None or budget >= bits


def review_returns(data, req, result):
    """An independent two-by-two table at the cut, including empty words."""
    p, f = map(int, req.operation[1][1:])
    r = len(data.paths)
    scores = data.scores(req.questions[0])
    clear = [i for i,x in enumerate(scores) if not x]
    b = len(clear)
    initial = int(data.test(req.questions[0][-1])(data.paths[0][0]))
    ensure(all(path[0] == path[-1] == data.paths[0][0] for path in data.paths), "not closed")
    ensure((result["kind"], result["past"], result["future"], result["letters"],
            result["silent"], result["initial"]) == ("returns", p, f, r, clear, initial),
           "different repeated paths")
    if req.weights == "thermal":
        review_mean(data, scores, {"kind": "mean", "terms": result["thermal"]})
    else:
        ensure("thermal" not in result, "undeclared weights")
    past = sorted(set(scores)) if p else [initial]
    future = sorted(set(scores)) if f else [initial]
    # Every reachable flag can be repeated, and OR produces no new flags.
    answers = {tuple(x | y for y in future) for x in past}
    need = (len(answers)-1).bit_length()
    ensure(result["bits"] == need, "wrong repeated price")
    if not need or req.mode == "design" or int(req.operation[2]):
        ensure("offers" not in result, "unexpected concession")
        return True
    # A silent future forces all retained pasts into one flag class.
    # Check its maximum cardinality by multiplying until the first crossing.
    left, right = 1, 2
    for _ in range(p):
        left *= r
        right *= b
        if left >= right:
            break
    choice = "hit" if left >= right else "clear"
    if req.weights == "thermal":
        choice = a.thermal_choice(result["thermal"], p)
    ensure(result["offers"] == [[choice, "all"], ["all", "hit"]], "wrong return bargain")
    return False
