"""Small exact lattices, independent of the conversion algorithm."""
from fractions import Fraction as F
from itertools import product
from math import isqrt
import unittest

from parley.radix import ROOT, Number, advance, answer, finish, place, rounded, tail


class Conversions(unittest.TestCase):
    def test_neighbors(self):
        # Choose a grid by construction. Check both sides of every tie
        # including the transitions to a new leading place.
        for base in (2, 3, 5, 10, 11, 12):
            for p in (1, 2):
                for m, e, sign in product(range(base**(p-1), base**p), (-4, 1), (-1, 1)):
                    unit = F(base)**e
                    for t in (0, 1, 2, 3):
                        x = Number(sign * (m + F(t, 4))*unit)
                        up = t > 2 or (t == 2 and m % 2)
                        self.assertEqual(rounded(x, "nearest", base, p), Number(sign*(m+up)*unit))
                        self.assertEqual(rounded(x, "chop", base, p), Number(sign*m*unit))

    def test_binary_flags(self):
        for p, m, sign in product(range(1, 7), range(1024), (-1, 1)):
            x = Number(F(sign*m, 64))
            truncated, flags = tail(x, p)
            self.assertEqual(finish(truncated, p, *flags), rounded(x, "nearest", 2, p))
            # Interpreting sticky as a positional bit gives round-to-odd.
            if m:
                y = sign*m * F(2)**(p+3-m.bit_length())
                odd = int(abs(y)) | int(abs(y) != int(abs(y)))
                self.assertEqual(rounded(x, "odd", 2, p+3),
                                 Number(F(sign*odd, 64)*F(2)**(m.bit_length()-p-3)))
            self.assertEqual(flags[2], int(m.bit_length() - (m & -m).bit_length() > p+1))

    def test_algebraic_boundaries(self):
        for a, b in product(range(-3, 4), repeat=2):
            x = Number(F(a, 3), F(b, 5))
            # Enclose √2 independently between two rationals.
            lo = F(1414213562373095, 10**15)
            ends = [x.a+x.b*r for r in (lo, lo+F(1, 10**15))]
            self.assertTrue(all(r//1 == x.floor() for r in ends))
            if b:
                self.assertTrue(all(tail(x, p)[1][2] for p in (1, 7, 53, 256)))
        # Catastrophic cancellation at far more than machine precision.
        d = 1 << 4096
        a = isqrt(2*d*d)
        self.assertEqual(Number(-a, d).floor(), 0)
        self.assertEqual(Number(a, -d).floor(), -1)
        self.assertEqual(place(Number(F(1, d)), 2), -4096)

    def test_mantissa_cells(self):
        for n in (1, 7, 200):
            for e in (-24, 0, 12):
                x = Number(F(10)**e)
                self.assertEqual(answer(x, ("bin", n)), 0)
                self.assertEqual(answer(x.scale(F(-999999, 1000000)), ("bin", n)), n-1)
        self.assertEqual(answer(Number(), ("bin", 200)), -1)
        self.assertEqual(answer(Number(), ("digit",)), 0)
        self.assertEqual(answer(Number(-123), ("digit",)), 1)
        self.assertEqual(answer(ROOT, ("sign", "dec", "dec")), -1)

    def test_mixed_radices(self):
        for route in ((11, 12, 10, 12, 11, 10), (12, 11, 10, 11, 12, 10)):
            x = Number(620)
            trip = []
            for base in route:
                x = advance(x, (("nearest", base, 2),))
                trip.append(x.a)
            self.assertEqual(trip, [616, 612, 610, 612, 616, 620] if route[0] == 11
                             else [624, 627, 630, 627, 624, 620])
