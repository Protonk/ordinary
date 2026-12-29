"""Finite checks for paper/company/sol.md. Only the printed ratios use floats."""

from collections import defaultdict
from fractions import Fraction
from math import exp


def clock(h=8, d=2):
    """Enumerate the reachable clock and check both one-step tests at radius 1."""
    m, length = h**3 // d, 2 * h**2
    assert h % d == 0 and m >= 2 * h**2

    def drift(x):
        s, j, sign = x
        wall = max(0, 3 * abs(s) - m)
        b = sign * min(j, length - j) + (wall if s < 0 else -wall)
        return min(m, max(-m, b))

    def test(x, edges, forward):
        # c = H g. Work in units of 1/(2H) for Y. Here R = 1, L = 4.
        H = 64 if forward else 32
        c = min(H, max(-H, drift(x)))
        first = second = 0
        for y, weight in edges:
            e = min(H, max(-H, drift(y)))
            a = y[0] - x[0]
            hw = 2 * abs(c - e) if forward else max(0, (c - e) * a)
            z = H * (1 - 2 * (y[0] ** 2 - x[0] ** 2)) - 4 * c * a + 2 * hw
            assert abs(z - 2 * hw) <= 9 * H  # Includes the exiting edges.
            first += weight * z
            second += weight * z**2
        assert 2 * first <= -3 * m * H + 4 * H**2
        assert second <= 2 * m * 43 * (2 * H) ** 2

    start = (0, 0, 1)
    incoming = defaultdict(list)
    states = [start]
    seen = {start}
    for x in states:
        s, j, sign = x
        edges = []
        for a in (-1, 1):
            weight = m + a * drift(x)
            if weight == 0:
                continue
            k = (j + 1) % length
            y = (s + a, k, sign if k else (1 if s + a <= 0 else -1))
            assert abs(y[0]) <= m and abs(drift(y) - drift(x)) <= 4
            edges.append((y, weight))
            incoming[y].append(x)
            if y not in seen:
                states.append(y)
                seen.add(y)
        assert sum(w for _, w in edges) == 2 * m
        if abs(s) <= 1:
            test(x, edges, False)
            test(x, edges, True)

    # Every reachable state must have a path home.
    back = [start]
    seen.remove(start)
    for y in back:
        for x in incoming[y]:
            if x in seen:
                seen.remove(x)
                back.append(x)
    assert not seen
    return len(states)


def block():
    """Count pulse draws staying within u/4 of their mean at every prefix."""
    h, d = 24, 8
    m, length, u = h**3 // d, 2 * h**2, h * d
    assert h % d == 0 and 6 * u < m
    weights, center = {0: 1}, 0
    for j in range(length):
        pulse = min(j, length - j)
        center += pulse
        following = defaultdict(int)
        for z, weight in weights.items():
            for a in (-1, 1):
                if 4 * abs(m * (z + a) - center) <= m * u:
                    following[z + a] += weight * (m + a * pulse)
        weights = following
    assert center == m * u
    mass = Fraction(sum(weights.values()), (2 * m) ** length)
    # For d = 8 the predicted lower bound is 1 - 2/e < 1/3.
    assert Fraction(1, 3) < mass < 1
    return mass


def label(m):
    """Exact probability of darkness given reunion, with n = M even."""
    assert m > 0 and m % 2 == 0
    labels = 2**m

    def reunion(radius):
        # The score has denominator (2M)^n. The label must also match.
        weights = {0: 1}
        for _ in range(m):
            following = defaultdict(int)
            for s, weight in weights.items():
                for a in (-1, 1):
                    if abs(s + a) <= radius:
                        following[s + a] += weight * (m - a * s)
            weights = following
        alternating = (m * (m + 1)) ** (m // 2)
        return alternating * labels + (weights[0] - alternating)

    conditional = Fraction(reunion(1), reunion(m))
    assert Fraction(1, 2) <= conditional < 1
    return conditional


if __name__ == "__main__":
    print(f"clock states checked {clock()}")
    print(f"good block mass {float(block()):.6f}  lower bound {1 - 2 / exp(1):.6f}")
    for n in (6, 24, 96):
        print(f"n = M = {n:2d}  dark given return {float(label(n)):.6f}")
