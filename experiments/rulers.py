"""Run with python3 -m experiments.rulers. Cross-check every grid through 1024."""
from bisect import bisect_left
from collections import Counter
from math import gcd

from parley.rulers import film, native_laps


def recurrent(n):
    """Discard vertices with no remaining predecessor until only cycles remain."""
    successor = {x: (3*x//2 if 3*x//2 < 2*n else (3*x//2)//2) for x in range(n, 2*n)}
    degree = Counter(successor.values())
    remove = [x for x in successor if not degree[x]]
    while remove:
        y = successor.pop(remove.pop())
        degree[y] -= 1
        if not degree[y]:
            remove.append(y)
    return successor


def check(n):
    permutation = recurrent(n)
    union = sorted(permutation)
    laps = native_laps(n)
    p, m = len(laps[0]), len(laps)
    wraps = sum(3*k >= 4*n for k in union)
    assert len(union) == p*m and gcd(len(union), wraps) == m
    assert len(set(film(n, lap) for lap in laps)) == 1
    for j, key in enumerate(union):
        assert permutation[key] == union[(j+wraps) % len(union)]
    for a, lap in enumerate(laps):
        assert min(lap) == lap[0]
        assert sorted(lap) == union[a::m]
        assert tuple(permutation[x] for x in lap) == lap[1:] + lap[:1]

    # All possible strict cuts, including the seam. The first m-1
    # nontrivial cuts split the classes one by one. The larger prefixes
    # produce no other binary splits.
    rulers = list(map(sorted, laps))
    differences = set()
    for j, key in enumerate([*union, 2*n]):
        counts = tuple(bisect_left(r, key) for r in rulers)
        assert counts == tuple(j//m + int(a < j%m) for a in range(m))
        differences.add(tuple(c-min(counts) for c in counts))
        assert max(counts)-min(counts) <= 1
    assert len(differences) == m
    return m


if __name__ == "__main__":
    counts = Counter(check(n) for n in range(1, 1025))
    print("Native grids 1–1024 · lap count → number of grids", dict(sorted(counts.items())))
    print("Several laps on", 1024-counts[1], "grids")
