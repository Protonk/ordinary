"""Check the price of naming the question after choosing a record.

For the six equally weighted returns, maximize the error over all 64
questions. Count errors in units of one history. Then count a family
of busy circuits which survive even the most frequent lamp visits.
"""

from itertools import permutations, product
from math import factorial
from inspection import adjacent, bit, energy_trace, group, read, start, target


def six_returns():
    # The preparation is disclosed at both ends. The eight reports
    # are the out-and-back reading of the four changes on page 3.
    outward = [(5, -1, 13), (4, 0, 14), (5, 1, 13), (6, 0, 14)]
    reports = outward + outward[-2::-1] + [read(start)[:3]]
    paths = [(start,)]
    for report in reports:
        paths = [p + (y,) for p in paths for y in adjacent(p[-1])
                 if read(y)[:3] == report]
    paths = sorted(p for p in paths if p[-1] == start)
    assert len(paths) == 6
    for p in paths:
        e = energy_trace(p)
        assert all(x != y for x, y in zip(p, p[1:]))
        assert sum(max(0, b-a) for a, b in zip(e, e[1:])) == 44
    cells = group(paths, bit)
    assert sorted(len(cell) for cell in cells.values()) == [3, 3]

    def errors(q):
        return sum(min(sum(q[p] == b for p in cell) for b in [False, True])
                   for cell in cells.values())

    whole = len(paths) - len(cells)
    worst = max(errors(dict(zip(paths, answers)))
                for answers in product([False, True], repeat=len(paths)))
    opening = errors({p: target(p) for p in paths})
    assert 2 * opening == 2 * worst == whole == 4
    print('Keep the bit at three. Whole past', whole, '/ 6 errors.',
          'Worst question', worst, '/ 6. Did a row open?', opening, '/ 6.')


def circuits(w):
    k = w // 4
    orders = [list(permutations(range(i, 2*k, 2))) for i in (0, 1)]
    paths = set()
    for a, b, c, d in product(*orders, *orders):
        top = set()
        history = []
        for pair in [*zip(a, b), *zip(c, d)]:
            for i in pair:
                # The entire middle row stays large below every i.
                top ^= {i}
                history.append(frozenset(top))
                equal = sum((j in top) == ((j+1) % w in top) for j in range(w))
                contacts = 2*w + equal + len(top)
                assert 4*contacts <= 15*w
                assert abs(sum((-1)**j for j in top)) <= 1
        assert not top and len(history) == w
        paths.add(tuple(history))
    assert len(paths) == factorial(k)**4
    print(w, 'columns,', len(paths), 'distinct all-reversal circuits on the chosen top sites.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    six_returns()
    for width in (4, 8, 12):
        circuits(width)
