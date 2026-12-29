"""Exact finite checks for forgetting names and for building a first-hit latch."""
from collections import Counter
from fractions import Fraction
from functools import lru_cache
from math import lcm


def add(x, y, a):
    """x += a*y, with zero entries omitted."""
    for i, v in y.items():
        x[i] = x.get(i, 0) + a*v
        if not x[i]:
            del x[i]


def anonymous(paths, values):
    """Decide for *all* finite populations, never just one prescribed record.

    The observation counts each state separately at each time. An unknown
    coefficient for each of these counters gives one equation per history.
    Eliminate in exact rationals and track each original equation's multiplier.
    """
    if not paths or len(paths) != len(values) or len({len(p) for p in paths}) != 1:
        raise ValueError("Need equally long histories with a value on each")
    return linear(({cell: Fraction(1) for cell in enumerate(p)} for p in paths), values)


def linear(rows, values):
    """A formula on each row or an integral dependency with unequal totals."""
    basis = {}
    for i, row in enumerate(rows):
        row = dict(row)
        val, origin = Fraction(values[i]), {i: Fraction(1)}
        while row:
            key = min(row)
            a = row[key]
            if key not in basis:
                basis[key] = ({k: x/a for k, x in row.items()}, val/a,
                              {k: x/a for k, x in origin.items()})
                break
            piv, result, used = basis[key]
            add(row, piv, -a)
            add(origin, used, -a)
            val -= a*result
        else:
            if val:
                scale = lcm(*(q.denominator for q in origin.values()))
                diff = {j: int(scale*q) for j, q in origin.items()}
                return "exchange", diff
    coefficients = {}
    for k in sorted(basis, reverse=True):
        row, val, _ = basis[k]
        c = val - sum(x*coefficients.get(j, 0) for j, x in row.items())
        if c:
            coefficients[k] = c
    return "formula", coefficients


def check_anonymous(paths, values, result):
    """A verifier using no elimination. A formula works for every population.
    An exchange specifies two equal-size, nonnegative integer populations.
    """
    kind, data = result
    if kind == "formula":
        return all(sum(data.get(k, 0) for k in enumerate(p)) == v
                   for p, v in zip(paths, values, strict=True))
    if kind != "exchange" or not all(type(n) is int and 0 <= i < len(paths)
                                    for i, n in data.items()):
        return False
    record = Counter()
    for i, n in data.items():
        for cell in enumerate(paths[i]):
            record[cell] += n
    return not any(record.values()) and sum(values[i]*n for i, n in data.items()) != 0


def wires(mask):
    return tuple(i for i in range(12) if mask >> i & 1)


def side(kind, t, s):
    return {"bare": 0, "clock": t, "odd": t % 2, "population": s.bit_count()}[kind]


def conflicts(paths, hit, kind):
    """Requirements when the latch is still zero. Ignore all later inputs.

    At the same auxiliary reading a first hit and a still-clear state
    require different outputs. Store one offending pair per difference mask.
    """
    clear, fire = {}, {}
    for i, path in enumerate(paths):
        for t, s in enumerate(path):
            d = side(kind, t, s)
            (fire if hit(s) else clear).setdefault(d, {})[s] = (i, t)
            if hit(s):
                break
    pairs = {}
    for d, events in fire.items():
        for x, left in events.items():
            for y, right in clear.get(d, {}).items():
                pairs.setdefault(x ^ y, (left, right))
    return pairs


def choose(conflict):
    """Find all smallest site sets meeting every forced distinction."""
    if 0 in conflict:
        return []
    best, winners = 13, []
    for m in range(4096):
        size = m.bit_count()
        if size <= best and all(m & z for z in conflict):
            if size < best:
                best, winners = size, []
            winners.append(m)
    return winners


def packing(conflict, n):
    """Seek a short lower bound. Disjoint pairs of inputs force different wires.
    This search is optional. A lower bound need not be attainable by packing.
    """
    masks = sorted(conflict, key=int.bit_count)
    @lru_cache(maxsize=None)
    def find(start, used, count):
        if count == 0:
            return []
        for i in range(start, len(masks)):
            m = masks[i]
            if (12 - used.bit_count()) < count*m.bit_count():
                break
            if m & used:
                continue
            tail = find(i+1, m | used, count-1)
            if tail is not None:
                return [m, *tail]
        return None
    return find(0, 0, n)


def synthesize(paths, hit, kind, mask):
    """Produce a truth table. Unused input patterns leave the bit alone."""
    trigger = set()
    for path in paths:
        for t, s in enumerate(path):
            if hit(s):
                trigger.add((side(kind, t, s), s & mask))
                break
    return trigger


def check_rule(paths, hit, kind, mask, trigger):
    """Compare the running answer on every prefix, including the initial state."""
    for p in paths:
        seen = latched = False
        for t, s in enumerate(p):
            seen = seen or hit(s)
            latched = latched or (side(kind, t, s), s & mask) in trigger
            if seen != latched:
                return False
    return True


def collision_mask(paths, hit, kind, pair):
    (i, t), (j, u) = pair
    if not (0 <= i < len(paths) and 0 <= j < len(paths)
            and 0 <= t < len(paths[i]) and 0 <= u < len(paths[j])):
        raise ValueError("invalid prefix")
    p, q = paths[i], paths[j]
    if (not hit(p[t]) or any(map(hit, p[:t])) or any(map(hit, q[:u+1]))
            or side(kind, t, p[t]) != side(kind, u, q[u])):
        raise ValueError("invalid collision")
    return p[t] ^ q[u]


def lower_bound(paths, hit, kind, pairs, size):
    """Verify a packing or, if it is not sharp, a cover of smaller designs."""
    masks = [collision_mask(paths, hit, kind, pair) for pair in pairs]
    used = 0
    for mask in masks:
        if mask & used:
            break
        used |= mask
    else:
        if len(masks) == size and all(masks):
            return True
    # Every smaller design extends to one of size size-1.
    return all(any(not (m & z) for z in masks)
               for m in range(4096) if m.bit_count() == size - 1)


def mean_bounds(terms):
    """Enclose a polynomial ratio using outward integer arithmetic."""
    # Two alternating partial sums enclose z. Round each power outwards.
    scale = 10**24
    z = term = Fraction(1)
    for k in range(1, 16):
        term *= Fraction(-1, 18*k)
        z += term
    lo, hi = int(scale*z), -(-scale*(z-term)//1)
    powers = [(scale, scale)]
    for _ in range(max(e for e,_,_ in terms)):
        x, y = powers[-1]
        powers.append((x*lo//scale, -(-y*hi//scale)))
    low = high = total_lo = total_hi = 0
    for e, n, d in terms:
        x, y = powers[e]
        low += n*(x if n >= 0 else y)
        high += n*(y if n >= 0 else x)
        total_lo += d*x
        total_hi += d*y
    return Fraction(low, total_hi if low >= 0 else total_lo), Fraction(high, total_lo if high >= 0 else total_hi)


def thermal_choice(terms, p):
    """Which past class retains more conditional mass for every future?

    Bound (1-hit)^p by binary powering. When hit has an exact constant
    coefficient ratio, use it directly. Never round a tie into a preference.
    """
    ratios = {Fraction(n,d) for _,n,d in terms}
    if len(ratios) == 1:
        q = 1 - ratios.pop()
        # q is strictly between 0 and 1 for the two-class trade.
        if p >= q.numerator:
            return "hit"
        return "hit" if 2*q**p <= 1 else "clear"
    scale = 10**24
    low, high = mean_bounds(terms)
    x, y = max(0, (1-high)*scale//1), min(scale, -((low-1)*scale//1))
    a = b = scale
    while p:
        if p & 1:
            a, b = a*x//scale, -(-b*y//scale)
        x, y = x*x//scale, -(-y*y//scale)
        p >>= 1
    if 2*b <= scale:
        return "hit"
    if 2*a > scale:
        return "clear"
    raise ValueError("thermal bounds cannot resolve the larger class at this precision")
