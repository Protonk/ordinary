"""Controls for the two sides of the return price, not a scaling fit.

Exhaust the choices of occupied columns and the added mark through
width 12. Build and price the layer orders independently of that test.
"""
from collections import defaultdict
from math import factorial


def frontier(w):
    # The union of the columns seen occupied is the marked set.
    for mask in range(1, 2**w):
        seen = {j for j in range(w) if mask & 1 << j}
        def rim(marked):
            return sum((i in marked) != ((i+1)%w in marked) for i in range(w))
        candidates = {(i+d)%w for i in seen for d in [-1, 1]} - seen
        assert len(candidates) <= rim(seen) <= 2*len(seen)
        assert all(rim(seen | {j}) <= rim(seen) for j in candidates)


def layers(w, q):
    p, b = divmod((w - q) // 2, q)
    lengths = [2*p+1+2*(j<b) for j in range(q)]
    assert sum(lengths) == w and all(n%2 for n in lengths)
    bases = [sum(lengths[:j]) for j in range(q)]
    orders = 1
    word = []
    for step in range(max(lengths) - 1):
        columns = [i+step for i,n in zip(bases,lengths) if step < n-1]
        even, odd = ([i for i in columns if i%2 == k] for k in [0,1])
        a, b1 = sorted([even,odd],key=len,reverse=True)
        assert len(a)-len(b1) <= 1
        orders *= factorial(len(a))*factorial(len(b1))
        # A particular permutation of each colour. Ties start on even.
        for i in range(len(a)):
            word.append(a[-1-i])
            if i < len(b1):
                word.append(b1[i])
    assert orders == factorial(q//2)**(4*p)*(factorial(b//2)*factorial((b+1)//2))**2
    return word, orders


def lights(w, word):
    # Only the middle row changes. Test neighbour support before each move.
    live = set(range(w))
    for i in word + word[::-1]:
        assert (i+1)%w in live
        live ^= {i}
        assert abs(sum(1 if j%2 else -1 for j in live)) <= 1
    assert live == set(range(w))


def credits(w, path):
    # The assertions check only on this list. The bound in the paper
    # uses a conditional moment, so it applies before we know the path.
    z = w // 2
    thresholds = []
    while z:
        thresholds.append(z)
        z //= 2
    seen = {}
    rewards = defaultdict(int)
    for x, y in zip(path, path[1:]):
        for z in thresholds:
            if len(x) <= z:
                seen[z] = set(x)
                rewards[z] = 0
            if z in seen:
                if len(x) >= z and y - seen[z]:
                    rewards[z] += 1
                seen[z].update(y)
    for z in thresholds:
        if z >= min(map(len,path)):
            assert rewards[z] == w-z


def main():
    for w in [4,8,12]:
        frontier(w)
    for w in range(4, 101, 4):
        for q in range(2, w//2+1, 2):
            word, count = layers(w,q)
            assert len(word) == w-q
            lights(w, word)
            path = [set(range(w))]
            for i in word + word[::-1]:
                path.append(path[-1] ^ {i})
            credits(w, path)
            if (w,q) in ((8,4),(12,4),(16,6),(24,4)):
                print(w, 'columns,', q, 'survivors,', count**2, 'paired orders')
    print('All circular boundaries through width 12, layer orders and last resets through 100.')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    main()
