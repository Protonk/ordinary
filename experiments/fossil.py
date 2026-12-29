"""Independent backward equations for the forward masses in fossil.mjs."""
from decimal import Decimal as D, getcontext
from functools import lru_cache
from itertools import product
import json
import sys

getcontext().prec = 40
sites = range(12)
across = [(j, j+1 if j%4 < 3 else j-3) for j in sites]
down = [(j, j+4) for j in range(8)]
diagonal = [(a, b+4) for a, b in across[:8]]
neighbors = [{a+b-j for a, b in across+down if j in (a,b)} for j in sites]
one = D(1)


@lru_cache(None)
def energy(s):
    large = s.bit_count()
    bonds = sum(c for edges, c in [(across+down,12), (diagonal,3)] for i,j in edges
                if ((s >> i) ^ (s >> j)) & 1 == 0)
    return large*(12-large)+bonds


def legal(s, j):
    return any(s & (1 << i) for i in neighbors[j])


@lru_cache(None)
def rate(cost):
    return (-D(max(0,cost))/18).exp()/18


@lru_cache(None)
def row(s, mode):
    out = []
    stay = one
    for i in sites:
        if mode == "clamp" and i not in (8,11):
            continue
        if legal(s,i):
            t = s ^ (1 << i)
            p = rate(energy(t)-energy(s))
            stay -= p
            if mode != "select" or i in (8,11):
                out.append((t,p))
    if mode == "select":
        # Selecting forbids slips as well as changes outside the pair.
        stay -= sum(((s >> i) & 15) == 15 for i in (0,4,8))*one/9
    if stay > 0:
        out.append((s,stay))
    return out


def returning(mode, outcome):
    @lru_cache(None)
    def value(n, s, direct):
        if not s & 256:
            sealed = bool(s & 2048) and not legal(s,11)
            return D(int(outcome == "exits" or (sealed and (direct or outcome == "sealed"))))
        if n == 0:
            return D(0)
        result = D(0)
        for t,p in row(s,mode):
            # A second flip of 11, or another facilitator on its first
            # growth, permanently disqualifies a direct impression.
            ok = direct and (s ^ t != 2048 or not (s & (128+1024+2048)))
            result += p*value(n-1,t,ok)
        return result
    answer = value(16,346,True)
    value.cache_clear()
    return answer


def check(observed):
    for mode in ("free", "select", "clamp"):
        results = {k:returning(mode,k) for k in ("sealed", "exits", "direct")}
        results["fraction"] = results["sealed"]/results["exits"]
        for key, v in results.items():
            assert abs(v-D(str(observed[mode][key]))) < D("1e-15")
        print(f"{mode:6}  returned {results['exits']:.6f}  sealed {results['sealed']:.6f}  "
              f"given return {results['fraction']:.6f}  direct {results['direct']:.6f}")

    v = [D(s >> 11) for s in range(4096)]
    checkpoints = (1,8,16,32,68)
    for n in range(1,69):
        v = [D(0)]*2048 + [sum(v[t]*p for t,p in row(s,"free")) for s in range(2048,4096)]
        if n in checkpoints:
            for s in (2395,2139):
                assert abs(v[s]-D(str(observed[str(s)][checkpoints.index(n)]))) < D("1e-15")
            print(f"{n:2} further attempts   stayed {v[2395]:.6f}   left {v[2139]:.6f}")

    for lead in (True, False):
        paths = []
        for i,j,k in product((8,10), (11,) if lead else (9,11), (0,2)):
            p = [90]
            for a in (i,j,k,i,1 if j == 11 else 3,5 if j == 11 else 7):
                assert legal(p[-1],a)
                p.append(p[-1] ^ (1 << a))
            paths.append(p)
        assert sorted(paths) == sorted(observed["freeFilm" if lead else "heldFilm"])
    print("Four paths fit the ideal moving window and eight the held one.")


if __name__ == "__main__":
    check(json.load(sys.stdin))
