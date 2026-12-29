"""Independent finite checks for native rulers and erased slip histories.

These references use only the integer recurrence and direct word expansion.
They deliberately do not call the production ruler solver.
"""
from collections import Counter
from fractions import Fraction
from itertools import product
import unittest

from parley.material import load


def successor(n, k):
    """Native rounded 3/2 map, in integer grid ticks."""
    return (3 * k) // (4 if 3 * k >= 4 * n else 2)


def laps(n):
    """All complete cycles, rotated to their minimum and sorted by minimum."""
    found = {}
    for start in range(n, 2 * n):
        path = []
        k = start
        while k not in path:
            path.append(k)
            k = successor(n, k)
        i = path.index(k)
        cycle = tuple(path[i:])
        if k == start and start == min(cycle):
            found[start] = cycle
    return tuple(found[k] for k in sorted(found))


def wraps(n, path):
    return tuple(int(3 * k >= 4 * n) for k in path)


def empirical_count(path, cut):
    """Count departures strictly below the (tick-scaled) cut."""
    return sum(k < cut for k in path)


def answer_vector(paths, cuts):
    return tuple(tuple(empirical_count(path, cut) for cut in cuts) for path in paths)


def price(vectors):
    """Minimum fixed tag width for a finite family of answer vectors."""
    classes = len(set(vectors))
    return (classes - 1).bit_length()


def departure_word(increments):
    x = 0
    departures = []
    for a in increments:
        departures.append(x)
        x += a
    return tuple(departures), x


class NativeRulerOracle(unittest.TestCase):
    def test_complete_cycles_and_rank_interlacing(self):
        expected = {
            26: (
                (27, 40, 30, 45, 33, 49, 36),
                (28, 42, 31, 46, 34, 51, 38),
            ),
            142: (
                (144, 216, 162, 243, 182, 273, 204, 153, 229, 171, 256, 192),
                (146, 219, 164, 246, 184, 276, 207, 155, 232, 174, 261, 195),
                (150, 225, 168, 252, 189, 283, 212, 159, 238, 178, 267, 200),
            ),
            152: (
                (153, 229, 171, 256, 192, 288, 216, 162, 243, 182, 273, 204),
                (155, 232, 174, 261, 195, 292, 219, 164, 246, 184, 276, 207),
                (159, 238, 178, 267, 200, 300, 225, 168, 252, 189, 283, 212),
                (160, 240, 180, 270, 202, 303, 227, 170, 255, 191, 286, 214),
            ),
        }
        for n, wanted in expected.items():
            actual = laps(n)
            with self.subTest(n=n):
                self.assertEqual(actual, wanted)
                for path in actual:
                    self.assertEqual(len(path), len(set(path)))
                    self.assertEqual(successor(n, path[-1]), path[0])
                    self.assertEqual(tuple(successor(n, k) for k in path),
                                     path[1:] + path[:1])

                    ordered = sorted(path)
                    c = sum(3 * k >= 4 * n for k in path)
                    for k, z in zip(path, path[1:] + path[:1]):
                        # The stored successor is the rank rotation by c.
                        rk = ordered.index(k)
                        rz = ordered.index(z)
                        self.assertEqual(rz, (rk + c) % len(path))

                    # Exact landings lie in the unit interval beginning at
                    # their stored successors. Their sorted CDF differs from
                    # the departure CDF by at most one at every breakpoint.
                    landing = tuple(Fraction(3 * k, 4 if 3 * k >= 4 * n else 2)
                                    for k in path)
                    breaks = sorted(set(ordered) | set(landing))
                    for t in breaks:
                        left = sum(k < t for k in path)
                        right = sum(y < t for y in landing)
                        self.assertIn(left - right, (0, 1))

        from parley.rulers import Laps, film, measured, native_laps
        for n, wanted in expected.items():
            self.assertEqual(native_laps(n), wanted)
            data = Laps(n, wanted)
            for path in wanted:
                ruler = measured(data, path)
                self.assertEqual(ruler.keys, tuple(sorted(path)))
                for cut in range(n, 2 * n + 1):
                    self.assertEqual(ruler.read(Fraction(cut, n)),
                                     Fraction(empirical_count(path, cut), len(path)))
                self.assertEqual(ruler.read("sqrt2"),
                                 Fraction(sum(k * k < 2 * n * n for k in path), len(path)))
        self.assertEqual(film(26, expected[26][0]), film(26, expected[26][1]))

    def test_n26_sqrt2_and_any_label_prices(self):
        n = 26
        paths = laps(n)
        below_sqrt2 = tuple(sum(k * k < 2 * n * n for k in p) for p in paths)
        self.assertEqual(below_sqrt2, (4, 3))
        self.assertEqual(price(tuple((v,) for v in below_sqrt2)), 1)

        # One threshold in each open gap between distinct keys is enough to
        # expose every difference between these two empirical rulers.
        cuts = sorted(set(k for p in paths for k in p))
        vectors = answer_vector(paths, cuts)
        self.assertEqual(len(set(vectors)), 2)
        self.assertEqual(price(vectors), 1)

    def test_n142_named_reading_and_window_partition(self):
        n = 142
        paths = laps(n)
        self.assertEqual(tuple(sum(k * k < 2 * n * n for k in p) for p in paths),
                         (6, 6, 6))
        # Strict cuts immediately after the three distinct minima make the
        # successive new counts visible as a triangular/one-hot window.
        cuts = (145, 147, 151)
        vectors = answer_vector(paths, cuts)
        self.assertEqual(vectors, ((1, 1, 1), (0, 1, 1), (0, 0, 1)))
        self.assertEqual(price(vectors), 2)
        increments = tuple((v[0], v[1] - v[0], v[2] - v[1]) for v in vectors)
        self.assertEqual(increments, ((1, 0, 0), (0, 1, 0), (0, 0, 1)))

    def test_n152_named_answer_misses_ruler_and_three_probes_separate(self):
        n = 152
        paths = laps(n)
        self.assertEqual(tuple(sum(k * k < 2 * n * n for k in p) for p in paths),
                         (6, 6, 6, 6))
        self.assertEqual(price(tuple((6,) for _ in paths)), 0)

        cuts = (154, 157, 160)
        vectors = answer_vector(paths, cuts)
        self.assertEqual(vectors, ((1, 1, 1), (0, 1, 1), (0, 0, 1), (0, 0, 0)))
        self.assertEqual(price(vectors), 2)
        # The first differences are three one-hot survivor windows plus the
        # all-zero case, so all four complete rulers have distinct codes.
        self.assertEqual(tuple((v[0], v[1] - v[0], v[2] - v[1]) for v in vectors),
                         ((1, 0, 0), (0, 1, 0), (0, 0, 1), (0, 0, 0)))


class SlipHistoryOracle(unittest.TestCase):
    def test_direct_expansion_histograms_and_erasure_collision(self):
        words = tuple(product((-1, 0, 1), repeat=5))
        records = {word: departure_word(word) for word in words}
        all_histograms = {tuple(sorted(departures)) for departures, _ in records.values()}
        ending_minus_two = tuple(word for word in words if records[word][1] == -2)
        filtered_histograms = {tuple(sorted(records[word][0])) for word in ending_minus_two}
        self.assertEqual((len(words), len(all_histograms)), (243, 36))
        self.assertEqual((len(ending_minus_two), len(filtered_histograms)), (30, 18))

        a = (1, -1, -1, 0, -1)
        b = (-1, -1, 1, -1, 0)
        da, final_a = records[a]
        db, final_b = records[b]
        self.assertEqual((final_a, final_b), (-2, -2))
        self.assertEqual((sum(a[:1]) ** 2, sum(b[:1]) ** 2), (1, 1))
        self.assertEqual((int(sum(a[:2]) == 0), int(sum(b[:2]) == 0)), (1, 0))
        # At the second update both receive prior square=1 and increment=-1,
        # yet home differs. Erasing the signed position loses the answer.
        self.assertEqual((sum(a[:1]) ** 2, a[1]), (sum(b[:1]) ** 2, b[1]))
        self.assertEqual((sum(a[:2]), sum(b[:2])), (0, -2))

        # Compare the expansion with the material adapter, then compare the
        # public history/departure implementation if the ruler module exists.
        data = load("slips", "window", "exact")
        from parley.rulers import departures, histories, measured
        self.assertEqual(data.size, len(words))
        production = histories(data)
        self.assertEqual(set(production), set(words))
        for word in words:
            self.assertEqual(tuple(departures(data, word)), records[word][0])
            ruler = measured(data, word)
            self.assertEqual(ruler.keys, tuple(sorted(records[word][0])))
            for cut in (Fraction(-2), Fraction(-1, 2), Fraction(0), Fraction(1, 2), Fraction(2)):
                exact = sum(Fraction(k) < cut for k in records[word][0])
                self.assertEqual(ruler.read(cut), Fraction(exact, 5))

        narrowed = data.restrict((("net", "-2"),))
        expected_narrowed = set(ending_minus_two)
        self.assertEqual(narrowed.size, 30)
        self.assertEqual(set(histories(narrowed)), expected_narrowed)
        self.assertEqual({tuple(sorted(departures(narrowed, w))) for w in histories(narrowed)},
                         filtered_histograms)


if __name__ == "__main__":
    unittest.main()
