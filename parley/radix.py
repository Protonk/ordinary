"""Exact a + b√2 and conversions with unbounded exponents."""
from dataclasses import dataclass
from fractions import Fraction
from math import isqrt, lcm


@dataclass(frozen=True)
class Number:
    a: Fraction = Fraction(0)
    b: Fraction = Fraction(0)

    def __post_init__(self):
        if any(type(c) not in (int, Fraction) for c in (self.a, self.b)):
            raise ValueError("use exact integer or rational coefficients")

    def __str__(self):
        if not self.b:
            return str(self.a)
        term = ("" if abs(self.b) == 1 else str(abs(self.b)) + "·") + "√2"
        if not self.a:
            return ("-" if self.b < 0 else "") + term
        return str(self.a) + ("-" if self.b < 0 else "+") + term

    def floor(self):
        # After clearing denominators the irrational summand is strictly
        # between consecutive integers, including for negative b.
        d = lcm(self.a.denominator, self.b.denominator)
        n, k = int(self.a*d), int(self.b*d)
        t = isqrt(2*k*k)
        return (n + (t if k >= 0 else -t-1)) // d

    def sign(self):
        if not self.a and not self.b:
            return 0
        return -1 if self.floor() < 0 else 1

    def shift(self, n):
        return Number(self.a+n, self.b)

    def scale(self, r):
        return Number(self.a*r, self.b*r)

    def power(self, n):
        if n < 0:
            raise ValueError("expected a nonnegative exponent")

        def mul(x, y):
            return Number(x.a*y.a + 2*x.b*y.b, x.a*y.b + x.b*y.a)
        result, base = Number(1), self
        while n:
            if n % 2:
                result = mul(result, base)
            n //= 2
            if n:
                base = mul(base, base)
        return result


ROOT = Number(0, 1)


def place(x, base):
    """Exponent of the first digit of positive x. Bracket by doubling."""
    if x.sign() <= 0 or base < 2:
        raise ValueError("expected a positive magnitude and a radix of at least two")

    def below(e):
        return x.shift(-Fraction(base)**e).sign() < 0

    lo, hi = -1, 1
    while below(lo):
        lo *= 2
    while not below(hi):
        hi *= 2
    while hi - lo > 1:
        mid = (hi + lo) // 2
        if below(mid):
            hi = mid
        else:
            lo = mid
    return lo


def split(x, base, p):
    """Return magnitude in units of the last place and its place value."""
    if p < 1:
        raise ValueError("expected positive precision")
    unit = Fraction(base)**(place(x, base) + 1 - p)
    return x.scale(1/unit), unit


def normalized(x):
    """Exact coordinate for equality of base-ten log mantissas. Zero is separate."""
    sign = x.sign()
    if not sign:
        return x
    y = x.scale(sign)
    return y.scale(Fraction(10)**-place(y, 10))


def rounded(x, mode, base, p):
    """Round the magnitude once, then restore the sign. At a tie choose
    the even multiple of the local spacing, including at a radix power.
    """
    sign = x.sign()
    if not sign:
        return Number()
    y, unit = split(x.scale(sign), base, p)
    m = y.floor()
    if mode == "nearest":
        side = y.scale(2).shift(-2*m-1).sign()
        m += int(side > 0 or (side == 0 and m % 2))
    elif mode == "odd" and base == 2:
        if y != Number(m):
            m |= 1
    elif mode != "chop":
        raise ValueError("unknown conversion")
    return Number(sign*m*unit)


FLAGS = ("guard", "round", "sticky")


def tail(x, p, *, depth=3):
    """Read the prefix and the first depth fields of G, R, S."""
    if not 0 <= depth <= 3:
        raise ValueError("unknown tail depth")
    sign = x.sign()
    if not sign:
        return Fraction(0), (0,)*depth
    y, unit = split(x.scale(sign), 2, p)
    places = min(depth, 2)
    extended = y.scale(1 << places)
    m = extended.floor()
    flags = tuple((m >> j) & 1 for j in reversed(range(places)))
    if depth == 3:
        flags += (int(extended != Number(m)),)
    return sign*(m >> places)*unit, flags


def finish(prefix, p, g, r, s):
    """Complete nearest-even from the truncated number and GRS alone."""
    sign = (prefix > 0) - (prefix < 0)
    if not sign or not g:
        return Number(prefix)
    y, unit = split(Number(abs(prefix)), 2, p)
    return Number(prefix + (sign*unit if r or s or y.floor() % 2 else 0))


def advance(x, instructions):
    for op in instructions:
        match op:
            case "inc" | "dec":
                x = x.shift(1 if op == "inc" else -1)
            case "half" | "double":
                x = x.scale(Fraction(1, 2) if op == "half" else 2)
            case (mode, base, p):
                x = rounded(x, mode, int(base), int(p))
            case _:
                raise ValueError("unknown arithmetic step")
    return x


def answer(x, question):
    match question:
        case ("bin", n, *steps):
            # floor(n log10 |x|) mod n, including exact decade boundaries.
            y = advance(x, steps)
            sign = y.sign()
            return place(y.scale(sign).power(int(n)), 10) % int(n) if sign else -1
        case ("sticky", p, *steps):
            return tail(advance(x, steps), int(p))[1][-1]
        case ("value", *steps):
            return advance(x, steps)
        case ("sign", *steps):
            return advance(x, steps).sign()
        case ("digit", *steps):
            y = advance(x, steps)
            sign = y.sign()
            return split(y.scale(sign), 10, 1)[0].floor() if sign else 0
        case _:
            raise ValueError("unknown arithmetic question")


def enclosure(x, base, p):
    """Adjacent grid points bracketing x, both representable at all q ≥ p."""
    sign = x.sign()
    if not sign:
        return x, x
    y, unit = split(x.scale(sign), base, p)
    m = y.floor()
    lo = Number(sign*m*unit)
    if lo == x:
        return x, x
    hi = Number(sign*(m+1)*unit)
    return (lo, hi) if sign > 0 else (hi, lo)


def cell(x, question):
    """An ordered interval identifier. Equal cells imply equal answers.
    Keep the decade so that the same digit a decade later cannot fool us.
    """
    if question[0] == "bin":
        y = advance(x, question[2:])
        sign = y.sign()
        return (sign, place(y.scale(sign).power(int(question[1])), 10)) if sign else (0,)
    if question[0] == "digit":
        y = advance(x, question[1:])
        sign = y.sign()
        return (sign, place(y.scale(sign), 10), answer(y, ("digit",))) if sign else (0,)
    if question[0] in ("value", "sign"):
        return answer(x, question)
    raise ValueError("no interval test for this question")
