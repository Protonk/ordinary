"""A third reading · independent finite check for ordinary. Python 3.10+.

Run with python3 experiments/inspection.py. No imports from either project.
Initial sizes 819. Four attempts. Both lamps stay dark on every attempt.
This experiment ends freely. The last check joins compatible halves of
one record to test a separate reunion statement.

Material reference   ordinary d35ccff, site/material.js
Question             Did any full row occur by attempt 4?
Available reports    N, S and H after each attempt
Optional bit         floor(2 E) mod 2, read at attempt 3
Price                Simultaneous site reads at attempt 4, addresses
                     selected from the reports through attempt 3.
All costs here refer to access to the strip. No cost of prior tabulation
or of the energy instrument itself has been included.
"""
from collections import defaultdict
from functools import lru_cache
from itertools import combinations, product

start = 819
sites = range(12)
right = [(i, i // 4 * 4 + (i + 1) % 4) for i in sites]
vertical = [(i, i + 4) for i in range(8)]
diagonal = [(i, j + 4) for i, j in right[:8]]
axial = right + vertical


def occupied(s, i):
    return (s >> i) & 1


def open_row(s):
    return any((s & mask) == mask for mask in (15, 240, 3840))


@lru_cache(None)
def read(s):
    n = s.bit_count()
    score = sum((-1)**(i // 4 + i % 4) * occupied(s, i) for i in sites)
    h, d = (sum(occupied(s, i) == occupied(s, j) for i, j in pairs)
            for pairs in (axial, diagonal))
    return n, score, h, n * (12 - n) + 12 * h + 3 * d  # final entry is 12 E


@lru_cache(None)
def adjacent(s):
    # A diagonal step is always possible. With a closed row a blocked
    # slip leaves hold mass. With all rows open a slip preserves sizes.
    mobile = {i for a, b in axial for i, j in [(a,b),(b,a)] if occupied(s,j)}
    return {s} | {s ^ (1 << i) for i in mobile}


def dark(s):
    _, score, h, _ = read(s)
    return abs(score) <= 1 and h <= 15


def public(path):
    return tuple(read(s)[:3] for s in path[1:])


def bit(path):
    return read(path[3])[3] // 6 % 2


def target(path):
    return any(map(open_row, path))


def energy_trace(path):
    return tuple(read(s)[3] for s in path)


def group(rows, key):
    groups = defaultdict(list)
    for row in rows:
        groups[key(row)].append(row)
    return groups


def differences(rows):
    # All actual differences in the last available board between rivals.
    return {p[-1] ^ q[-1] for p, q in combinations(rows, 2) if target(p) != target(q)}


def least_probes(conflicts):
    for k in range(13):
        for addresses in combinations(sites, k):
            mask = sum(1 << j for j in addresses)
            if all(mask & x for x in conflicts):
                return addresses
    raise AssertionError('Some histories have already met again')


def trial(paths, report, last_visible):
    records = group(paths, report)
    # Look for unlike answers within each COMPLETE record. The addresses
    # have to be chosen one step earlier. Pool all constraints for every
    # possible future sharing that earlier prefix. No target enters a key.
    obligations = defaultdict(set)
    pending = set()
    unresolved = 0
    for rows in records.values():
        diffs = differences(rows)
        if not diffs:
            continue
        unresolved += 1
        pending.update(rows)
        keys = {last_visible(p) for p in rows}
        assert len(keys) == 1
        obligations[keys.pop()].update(diffs)

    policy = {k:least_probes(v) for k,v in obligations.items()}
    answers = {}
    for path in paths:
        addresses = policy.get(last_visible(path), ())
        replies = tuple(occupied(path[-1], i) for i in addresses)
        key = report(path), replies
        assert answers.setdefault(key, target(path)) == target(path)
    print(len(records), 'records,', unresolved, 'open,', len(pending),
          'histories still in question, worst cost', max(map(len,policy.values())))
    return pending, max(map(len, policy.values()))


def by_hand(word):
    s = start
    path = [s]
    for i in word:
        t = s ^ (1 << i)
        assert t in adjacent(s) and dark(t)
        path.append(t)
        s = t
    return tuple(path)


def clamp_trial(examples):
    """Read one size, then hold that site alone for the next attempt.

    The second address is chosen on the first reply, before the release.
    Construct rivals for every first address and every possible response
    of the second reader. The held site still licenses its neighbours.
    """
    visits = 0
    for i, j in product(sites, repeat=2):
        # Select the pair BEFORE reading the second address. The same
        # pair defeats every second choice, with different continuations.
        lo = 2 if i in (0, 1, 10, 11) else 0
        p, q = examples[lo:lo + 2]
        assert bit(p) == bit(q) and target(p) != target(q)
        assert occupied(p[-1], i) == occupied(q[-1], i)
        meet = p[2]
        assert meet == q[2]
        # Two legal ways back. Keep the two flips outside j for last.
        def toward(x):
            return [y for y in adjacent(x) if (y ^ x).bit_count() == 1
                    and (y ^ meet).bit_count() == 1 and meet in adjacent(y)]
        for u, v in product(toward(p[-1]), toward(q[-1])):
            if occupied(u, j) != occupied(v, j):
                continue
            if any(occupied(a, pin) != occupied(b, pin) for a, b, pin in
                   [(p[-1], u, i), (q[-1], v, i), (u, meet, j), (v, meet, j)]):
                continue
            if read(u) != read(v):
                continue
            assert energy_trace(p) == energy_trace(q)
            assert read(u)[3] in (200, 206) and read(meet)[3] == 212
            assert dark(u) and dark(v) and dark(meet)
            visits += 1
            break
        else:
            raise AssertionError((i, j))
    assert visits == 144
    print('One clamped reading per attempt. All 144 address pairs permit reunion.')



def test():
    paths = [(start,)]
    for _ in range(4):
        paths = [p + (s,) for p in paths for s in adjacent(p[-1]) if dark(s)]
    assert len(paths) == len(set(paths)) == 10889
    print(len(paths), 'four-attempt size paths')
    a, x = trial(paths, public, lambda p: public(p)[:3])
    b, y = trial(paths, lambda p:(public(p), bit(p)), lambda p:(public(p)[:3], bit(p)))
    c, z = trial(paths, lambda p:(public(p), bit(p)), lambda p:public(p)[:3])
    assert a == b == c and len(a) == 80 and (x,y,z) == (2,1,2)

    # At most two thermal weights per ambiguous public record. Within
    # EACH bit value a pair of pure flips has the same complete energies,
    # hence the same product of thermal factors for every positive bath.
    for rows in group(a, public).values():
        assert len(rows) == 4
        for t in (0,1):
            pair = [p for p in rows if bit(p) == t]
            assert len(pair) == 2 and {target(p) for p in pair} == {True,False}
            assert len({energy_trace(p) for p in pair}) == 1
            assert all(u != v for p in pair for u,v in zip(p, p[1:]))
    print('Every ambiguous record has thermal odds 1:1, with or without the bit.')
    words = ((0,1,0,1), (0,1,10,11), (8,9,2,3), (8,9,8,9))
    examples = [by_hand(w) for w in words]
    assert len({public(p) for p in examples}) == 1
    print('One common record', public(examples[0]))
    for w,p in zip(words,examples):
        print(w, '12E', energy_trace(p)[1:], 'bit', bit(p), 'last', p[-1], 'opened',target(p))
    for p,q in (examples[:2], examples[2:]):
        print('Addresses separating this pair', [i for i in sites if occupied(p[-1]^q[-1], i)])
    clamp_trial(examples)
    loops = [by_hand(w+w[::-1]) for w in words[:2]]
    def inputs(p):
        lead = tuple(occupied(s,5) - occupied(s,7) for s in p)
        return public(p), energy_trace(p), lead
    assert all(p[-1] == start for p in loops)
    assert inputs(loops[0]) == inputs(loops[1])
    assert target(loops[0]) != target(loops[1])
    print('Eight moves back to 819 keep energy, score, population, contacts and lead input identical.')

    # For this second experiment, require the first four public readings
    # above, then the reverse record and reunion at 819. Reversal of every
    # edge is legal since a site's neighbours are unaffected by its flip.
    # All possible halves are on the original list, even read backwards.
    halves = [p for p in paths if public(p) == public(examples[0])]
    assert set(halves) == set(examples)
    returns = [p + q[-2::-1] for p,q in product(halves, repeat=2) if p[-1] == q[-1]]
    assert len(returns) == 6 and len({public(p) for p in returns}) == 1
    for p in returns:
        assert all(s != t and t in adjacent(s) for s,t in zip(p,p[1:]))
        e = energy_trace(p)
        assert sum(max(0,y-x) for x,y in zip(e,e[1:])) == 44
    def count(rows):
        return sum(map(target,rows)), len(rows)
    assert count(returns) == (2,6)
    for mark in (bit, lambda p:bit(p[::-1])):
        assert all(count(rows) == (1,3) for rows in group(returns,mark).values())
    both = group(returns,lambda p:(bit(p), bit(p[::-1])))
    assert {k:count(v) for k,v in both.items()} == {
        (0,0):(1,2), (0,1):(0,1), (1,0):(0,1), (1,1):(1,2)}
    print('Six equal-weight returns on this record. Opening probability 1/3 given either bit alone.')
    print('With bits at 3 and 5, agreement gives 1/2 and disagreement rules out opening.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    test()
