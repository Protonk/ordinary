"""One tag must work for each possible surviving, identified band.

A vertex is a distinct (undamaged record, required answer) pair. Histories
with the same pair can use one representative's tag in any feasible code.
"""
from itertools import combinations


def rows(trial):
    return tuple(dict.fromkeys(zip(trial.words, trial.targets, strict=True)))


def graph(vertices):
    edges = [set() for _ in vertices]
    for i, j in combinations(range(len(vertices)), 2):
        (a, x), (b, y) = vertices[i], vertices[j]
        if x != y and any(u == v for u,v in zip(a, b, strict=True)):
            edges[i].add(j)
            edges[j].add(i)
    return edges


def attempt(edges, capacity):
    """Return a colouring or an exhaustive tree with choices up to renaming."""
    paint = {}

    def descend():
        if len(paint) == len(edges):
            return [paint[i] for i in range(len(edges))], None
        remaining = (i for i in range(len(edges)) if i not in paint)
        blocked = {i: {paint[j] for j in edges[i] if j in paint} for i in remaining}
        v = max(blocked, key=lambda i: (len(blocked[i]), len(edges[i])))
        children = []
        # Introduce at most one fresh name, after trying all the old names.
        for colour in range(min(capacity, len(set(paint.values()))+1)):
            if colour in blocked[v]:
                continue
            paint[v] = colour
            code, tree = descend()
            del paint[v]
            if code is not None:
                return code, None
            children.append(tree)
        return None, [v, children]

    return descend()


def design(trial):
    edges = graph(rows(trial))
    clique = []
    for i in sorted(range(len(edges)), key=lambda i: -len(edges[i])):
        if all(j in edges[i] for j in clique):
            clique.append(i)
    # A greedy upper bound. Ask for a refutation only at the next bit width.
    code = []
    for i, neighbors in enumerate(edges):
        used = {code[j] for j in neighbors if j < i}
        code.append(next(c for c in range(len(used)+1) if c not in used))
    while (bits := max(code).bit_length()) > (len(clique)-1).bit_length():
        smaller, tree = attempt(edges, 1 << (bits-1))
        if smaller is None:
            return code, {"tree": tree}
        code = smaller
    return code, {"clique": clique}


def decoding(trial, code):
    for ((word, target), tag) in zip(rows(trial), code, strict=True):
        for survivor in enumerate(word):
            yield (survivor, tag), target
