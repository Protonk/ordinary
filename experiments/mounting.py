"""Price the coupling separately. No change to the window's size law.

Use fractions for the strip and the mounting. Return the cost in the
exponent, so the relative weights can be compared before taking exp.
"""
from fractions import Fraction as F
from itertools import product
from math import exp

temperature = F(3, 2)
H = [(i, i+1 if i%4 != 3 else i-3) for i in range(12)]
V = [(i, i+4) for i in range(8)]
D = [(a, b+4) for a, b in H[:8]]


def bits(s):
    return [(s >> i) & 1 for i in range(12)]


def energy(s, q, c):
    b = bits(s)
    e = F(sum(b)-6, 6)
    space = [e]*12
    space[5] -= q
    space[7] += q
    elastic = sum((x-(2*r-1))**2 for x, r in zip(space, b))/4
    return (elastic + sum(b[i] == b[j] for i, j in H+V)
            + F(1, 4)*sum(b[i] == b[j] for i, j in D) + c*q)


def relax(q, s, c):
    b = bits(s)
    return max(F(0), (31*q - c - b[5] + b[7])/32)


def path(codes, c=F(1, 2)):
    s, q = 347, F(0)
    start = energy(s, q, c)
    exchange, released, uphill = F(0), F(0), F(0)
    for i in codes:
        b = bits(s)
        assert any((u == i and b[v]) or (v == i and b[u]) for u, v in H+V)
        t = s ^ (1 << i)
        jump = energy(t, q, c) - energy(s, q, c)
        uphill += max(0, jump)
        exchange += jump
        new = relax(q, t, c)
        loss = energy(t, q, c) - energy(t, new, c)
        assert loss >= F(31, 2)*(new-q)**2
        released += loss
        s, q = t, new
    assert s == 347 and exchange - released == energy(s, q, c) - start
    return q, uphill, released


def check():
    # Thresholds for an immediate return and a return after the excursion.
    for middle, boundary in [((), F(31, 63)), ((6, 6), F(92287, 125055))]:
        route = (7, *middle, 7)
        epsilon = F(1, 2**80)
        assert float(boundary-epsilon) == float(boundary+epsilon)
        assert path(route, boundary-epsilon)[0] > 0
        assert path(route, boundary)[0] == path(route, boundary+epsilon)[0] == 0

    q = F(59519, 2**21)
    baseline = F(71, 12)
    for first, last in product((5, 7), repeat=2):
        residue, cost, loss = path((first, 6, 6, first, last, last))
        assert residue == (F(56149183, 2**31) if first == last == 7 else 0)
        assert cost == baseline + (0 if first == 5 else q if last == 5 else -q)
        print(f"{first} then {last} · final q {residue} · uphill {cost} · relaxation heat {loss}")
    u = exp(-float(q/temperature))
    print("Given a seated return, first via 7 · prescribed 1/3 · coupled", u/(2+u))


if __name__ == "__main__":
    check()
