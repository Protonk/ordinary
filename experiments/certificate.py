"""Check the published tables directly on the labelled sites, using integers.

Independent of the JS transition code, exponential bounds and solvers.
The first-occurrence order of rows is part of the file format.
"""

from fractions import Fraction
from functools import cache
import json
from pathlib import Path

UNIT = 10**25
SCALE = 10**15
ROOT = Path(__file__).resolve().parents[1] / "site" / "studies"


@cache
def weights(delta, proposals):
    # Use 1/exp(x) and bound the *positive* series tail by a geometric sum.
    x = Fraction(max(0, delta), proposals)
    assert x < 42
    term = partial = Fraction(1)
    for k in range(1, 41):
        term *= x / k
        partial += term
    upper = partial + (term * x / 41) / (1 - x / 42)
    return (UNIT // (proposals * upper), -(-UNIT // (proposals * partial)))


def verify(size):
    h = size // 4
    q = size + 2 * h
    seed = {8: 23, 12: 122}[size]
    ordered = {8: 4, 12: 8}[size]
    cells = range(size)
    horizontal = [(i, (i // 4) * 4 + (i + 1) % 4) for i in cells]
    orth = horizontal + [(i, i + 4) for i in range(size - 4)]
    diagonal = [(i, j + 4) for i, j in horizontal[:-4]]
    families = {}

    @cache
    def state(s):
        bits = [(s >> i) & 1 for i in cells]
        n = sum(bits)
        cost = n * (size - n)
        cost += size * sum(bits[i] == bits[j] for i, j in orth)
        cost += (size // 4) * sum(bits[i] == bits[j] for i, j in diagonal)
        can = {i for a, b in orth for i, j in [(a, b), (b, a)] if bits[j]}
        open_row = any(sum(bits[i:i+4]) == 4 for i in range(0, size, 4))
        match = sum(bits[i] == ((i + i // 4) % 2) for i in cells)
        crystal = abs(size - 2 * match) >= ordered
        return cost, open_row, crystal, sorted(s ^ (1 << i) for i in can)

    for s in range(1, 2**size):
        variants = set()
        for k in range(4):
            r = 0
            for i in range(0, size, 4):
                a = (s >> i) & 15
                r |= (((a << k) | (a >> (4 - k))) & 15) << i
            variants.update((r, int(f"{r:0{size}b}"[::-1], 2)))
        families[s] = sorted(variants)

    def arrive(x, m):
        _, f, c, _ = state(x)
        if m == 0 and f and c:
            return 0, 5
        if m == 1 and c:
            return 0, 3
        if m == 2 and f:
            return 0, 4
        return families[x][0], m or (int(f) + 2 * c)

    nodes = [arrive(seed, 0)]
    indices = {nodes[0]: 0}
    for s, m in nodes:
        if s:
            for x in sorted(state(s)[3], key=lambda v: v ^ s):
                child = arrive(x, m)
                if child not in indices:
                    indices[child] = len(nodes)
                    nodes.append(child)

    table = json.loads((ROOT / f"order-{size}.json").read_text())
    assert len(nodes) == len(table)
    checks = 0
    for (s, m), values in zip(nodes, table):
        assert len(values) == 4
        assert all(type(t) is int and t >= 0 for t in values)
        if not s:
            assert values == [0] + [SCALE * (m == j) for j in (3, 4, 5)]
            continue
        for x in families[s]:
            # Test h >= 1 + Ph and l <= Pl using transition differences
            # instead of estimating the probability of remaining at x.
            margin = [-UNIT, 0, 0, 0]
            cost, _, _, out = state(x)
            for y in out:
                lower, upper = weights(state(y)[0] - cost, q)
                child = table[indices[arrive(y, m)]]
                for j in range(4):
                    gain = child[j] - values[j]
                    if j == 0:
                        gain = -gain
                    margin[j] += gain * (lower if gain >= 0 else upper)
            assert min(margin) >= 0
            checks += 1
    print(size, "sites,", checks, "labelled nonterminal states verified",
          "H =", max(row[0] for row in table))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable Python assertions")
    verify(8)
    verify(12)
