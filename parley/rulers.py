"""Departure rulers for native laps and the strip's signed opportunities."""
from bisect import bisect_left
from dataclasses import dataclass
from fractions import Fraction
from hashlib import sha256
from itertools import accumulate, pairwise, product
import json
from math import ceil, isqrt
import re

from .carry import Slips


def successor(n, k):
    return 3*k // (4 if 3*k >= 4*n else 2)


def native_laps(n):
    """Visit the entire grid once. Discard transients, preserve travel order."""
    if type(n) is not int or n < 1:
        raise ValueError("expected a positive grid size")
    seen, laps = set(), []
    for k in range(n, 2*n):
        path = {}
        while k not in seen:
            seen.add(k)
            path[k] = len(path)
            k = successor(n, k)
        if k in path:
            cycle = tuple(path)[path[k]:]
            start = cycle.index(min(cycle))
            laps.append(cycle[start:] + cycle[:start])
    return tuple(sorted(laps))


@dataclass(frozen=True)
class Laps:
    n: int
    paths: tuple

    @property
    def size(self):
        return len(self.paths)

    def identity(self):
        raw = json.dumps([self.n, self.paths], separators=(",", ":")).encode()
        return "laps-v1:" + sha256(raw).hexdigest()


def histories(data):
    """The slip alphabet comes from the checked signed edges at each cut."""
    if isinstance(data, Slips):
        words = product(*[(-1, 0, 1) if hold else (-1, 1) for _, _, hold in data.steps])
        return tuple(w for w in words if data.end is None or sum(w) == data.end)
    return data.paths


def departures(data, path):
    """Positions immediately before each move. An occupied site can recur."""
    if isinstance(data, Slips):
        return tuple(accumulate(path, initial=0))[:-1]
    return path


def film(n, path):
    """Only normalized ranks and wrap decisions, including the opening rank."""
    rank = {key: i for i, key in enumerate(sorted(path))}
    return tuple((rank[x], int(3*x >= 4*n)) for x in path)


def parse_label(label):
    if type(label) is str and label == "sqrt2":
        return label
    if type(label) in (Fraction, int) or (type(label) is str
            and re.fullmatch(r"-?[0-9]+(?:/[1-9][0-9]*)?", label)):
        return Fraction(label)
    raise ValueError("expected an exact rational label or sqrt2")


def boundary(label, scale):
    """First integer key at or above the label, including an exact tie."""
    value = parse_label(label)
    if value == "sqrt2":
        return isqrt(2*scale*scale) + 1
    return ceil(value*scale)


@dataclass(frozen=True, slots=True)
class Ruler:
    """A multiset of integer marks in units of 1/scale. History order is gone."""
    scale: int
    keys: tuple

    def __post_init__(self):
        if (type(self.scale) is not int or self.scale <= 0 or type(self.keys) is not tuple or not self.keys
                or any(type(k) is not int for k in self.keys)
                or any(x > y for x,y in pairwise(self.keys))):
            raise ValueError("expected a positive scale and sorted integer departures")

    def count(self, label):
        return bisect_left(self.keys, boundary(label, self.scale))

    def read(self, label):
        return Fraction(self.count(label), len(self.keys))

    def read_cut(self, tick):
        """An external comparator supplies ceil(scale*x) for another exact x."""
        if type(tick) is not int:
            raise ValueError("expected an integer grid cut")
        return Fraction(bisect_left(self.keys, tick), len(self.keys))

    def append(self, key):
        """One further departure, in the same units and with the same weight."""
        if type(key) is not int:
            raise ValueError("expected an integer departure key")
        i = bisect_left(self.keys, key)
        return Ruler(self.scale, self.keys[:i] + (key,) + self.keys[i:])

    def separate(self, other):
        """First grid cut just past a key of unequal multiplicity."""
        if self.scale != other.scale or len(self.keys) != len(other.keys):
            raise ValueError("compare rulers on the same grid and of the same length")
        for a, b in zip(self.keys, other.keys):
            if a != b:
                return Fraction(min(a, b)+1, self.scale)
        raise ValueError("identical rulers")


def measured(data, path):
    scale = data.n if isinstance(data, Laps) else 1
    return Ruler(scale, tuple(sorted(departures(data, path))))


def supplied(data):
    """A public reference with one vote per grid point, independent of the path."""
    if isinstance(data, Laps):
        return Ruler(data.n, tuple(range(data.n, 2*data.n)))
    length = len(data.steps)
    return Ruler(1, tuple(range(1-length, length)))
