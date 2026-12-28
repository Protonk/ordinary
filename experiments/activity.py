"""Independent lower bound on reversal probability, 16 by 3.

Use closed walks on column pairs and repeated squaring with min and +.
Only a walk with total acceptance below 3 could violate the bound.
"""

from fractions import Fraction
from functools import cache
from itertools import product


@cache
def fee(j):
    if j <= 0:
        return 10**6
    x = Fraction(j, 288)
    assert x <= 4
    # After term 35 the remaining tail is less than one more such term.
    partial = term = Fraction(1)
    for i in range(1, 36):
        term *= x / i
        partial += term
    return 10**6 // (partial + term)


def verify(n):
    columns = list(product((-1, 1), repeat=3))
    pop = [x.count(1) for x in columns]
    m = 48

    def charge(x, y, z):
        # Use incident spins and two fully relaxed energies.
        left, mid, right = columns[x], columns[y], columns[z]
        amount = 0
        for r, s in enumerate(mid):
            axis = [left[r], right[r]] + [v for i, v in enumerate(mid) if abs(i - r) == 1]
            if max(axis) < 0:
                continue
            diag = ([left[r - 1]] if r else []) + ([right[r + 1]] if r < 2 else [])
            change = (n - s) * (m - n + s) - n * (m - n)
            amount += fee(4 * change - m * s * (4 * sum(axis) + sum(diag)))
        return amount

    # Edge (x,y) -> (y,z) records the population and cost in y alone.
    paths = [{} for _ in range(64)]
    for x, y, z in product(range(8), repeat=3):
        paths[x*8 + y][y*8 + z, pop[y]] = charge(x, y, z)
    for length in [2, 4, 8, 16]:
        joined = [{} for _ in range(64)]
        for start, row in enumerate(paths):
            for (middle, k), v in row.items():
                for (end, l), u in paths[middle].items():
                    if v + u >= 3_000_000 or not k + l <= n <= k + l + 3*(16 - length):
                        continue
                    if length == 16 and end != start:
                        continue
                    key = end, k + l
                    joined[start][key] = min(joined[start].get(key, 3_000_000), v + u)
        paths = joined
    assert not any(paths), n


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable Python assertions")
    for i in range(1, 49):
        verify(i)
    print("No closed walk cheaper than 3 through 16 column pairs, any active population.")
