"""A boundary experiment. Keep the live configuration and pay for the past.

One table per live state. A row is a prefix and a column is a continuation
with a question that can be selected after the continuation is observed.
No prefix code can depend on the column. All products must be legal.
"""
from collections import Counter, defaultdict
from dataclasses import dataclass


@dataclass(frozen=True)
class Table:
    state: int
    past: tuple     # paths strictly before the cut, in lexical order
    futures: tuple  # (strict suffix, question index)
    columns: tuple  # one vector of answers per future


def tables(data, req):
    cut = int(req.operation[1])
    cells = defaultdict(dict)
    for i, path in enumerate(data.paths):
        cells[path[cut]][path[:cut], path[cut+1:]] = i
    tasks = []
    for q in req.questions:
        if q[0] == "when":
            guard = data.scores(q[1])
            if not any(guard):
                raise ValueError("no continuation satisfies this guard")
            tasks.append((guard, data.scores(q[2])))
        else:
            tasks.append((None, data.scores(q)))
    result = []
    for state, matrix in sorted(cells.items()):
        rows = tuple(sorted({p for p,_ in matrix}))
        tails = sorted({f for _,f in matrix})
        if len(matrix) != len(rows)*len(tails):
            raise ValueError("joining these prefixes and suffixes would invent histories")
        futures, columns = [], []
        for f in tails:
            indices = [matrix[p,f] for p in rows]
            for j, (guard, scores) in enumerate(tasks):
                if guard is not None:
                    if any(guard[i] != guard[indices[0]] for i in indices):
                        raise ValueError("a guard depends on hidden history")
                    if not guard[indices[0]]:
                        continue
                futures.append((f,j))
                columns.append(tuple(scores[i] for i in indices))
        result.append(Table(state, rows, tuple(futures), tuple(columns)))
    return result


def labels(items):
    """Canonical class numbers in order of first appearance."""
    seen = {}
    return tuple(seen.setdefault(x, len(seen)) for x in items)


def refine(code, column):
    return labels(zip(code, column, strict=True))


def classify(table, selected):
    code = (0,)*len(table.past)
    for i in selected:
        code = refine(code, table.columns[i])
    return code


def partitions(table):
    """Close the one-class partition under each available distinction.

    Columns inducing the same partition impose the same memory obligation.
    Enumerate joins of distinctions, avoiding a powerset of physical futures.
    """
    tests = {labels(c): i for i, c in enumerate(table.columns)}
    cover = []
    pending = [(0,)*len(table.past)]
    seen = set(pending)
    for parent, code in enumerate(pending):
        for test, index in tests.items():
            finer = refine(code, test)
            if finer not in seen:
                pending.append(finer)
                seen.add(finer)
                cover.append([parent, index])
    return pending, cover


def offers(table, budget):
    """All undominated deals by promised columns and number of admitted pasts.

    A deal admits the SAME pasts for every promised future. No adversarial
    suffix can force the encoder to change its mind. Keep one optimum on ties.
    """
    groups = defaultdict(list)
    for i, col in enumerate(table.columns):
        groups[labels(col)].append(i)
    candidates = []
    codes, cover = partitions(table)
    for code in codes:
        future = frozenset(i for col, js in groups.items() if refine(code, col) == code for i in js)
        if not future:
            continue
        largest = Counter(code).most_common(1 << budget)
        candidates.append((future, sum(n for _,n in largest), code, dict(largest)))
    # A strict superset comes first. A dominated candidate cannot subsequently
    # be needed to dominate another one.
    frontier = []
    for item in sorted(candidates, key=lambda r: (-len(r[0]), -r[1], sorted(r[0]))):
        promised, n, _, _ = item
        if not any(promised <= other and n <= m for other,m,_,_ in frontier):
            frontier.append(item)
    deals = []
    for cols, _, code, winners in frontier:
        index = {c:i for i,c in enumerate(winners)}
        deals.append({"columns": sorted(cols), "code": [index.get(c,-1) for c in code]})
    return deals, cover


def plan(data, req):
    cut = int(req.operation[1])
    blocks, size = [], 0
    budget = None if req.mode == "design" else int(req.operation[2])
    for table in tables(data, req):
        code = classify(table, range(len(table.columns)))
        bits = max(code).bit_length()
        size = max(size, bits)
        row = {"state": table.state, "code": list(code)}
        if budget is not None and bits > budget:
            row["offers"], row["cover"] = offers(table, budget)
        blocks.append(row)
    return {"kind": "memory", "cut": cut, "bits": size, "blocks": blocks}


def decode(table, code, tag, column):
    """Use the saved tag and the realized future, with the public table only."""
    answers = {table.columns[column][i] for i,x in enumerate(code) if x == tag and x >= 0}
    if len(answers) != 1:
        raise ValueError("the retained tag and future do not determine an answer")
    return answers.pop()


def returns(data, req, thermal=None):
    """Count whole return words through the two possible values of an OR.

    Exponents are retained. No table indexed by the words is constructed.
    """
    _, before, after = req.operation[1]
    p, f = int(before), int(after)
    start = data.paths[0][0]
    if any(path[0] != start or path[-1] != start for path in data.paths):
        raise ValueError("repeat needs a common return state")
    hit = data.test(req.questions[0][-1])
    r = len(data.paths)
    silent = [i for i,path in enumerate(data.paths) if not any(map(hit,path))]
    b = len(silent)
    variable = p > 0 and 0 < b < r
    evidence = {"kind": "returns", "past": p, "future": f, "letters": r, "silent": silent,
                "initial": int(hit(start)), "bits": int(variable)}
    if thermal is not None:
        evidence["thermal"] = thermal
    if variable and req.mode != "design" and req.operation[2] == "0":
        # The larger past class buys all futures. Compare r^p with 2 b^p.
        # For p >= b, (1 + 1/b)^b >= 2, so even enormous p stays cheap.
        bigger = p >= b or r**p >= 2 * b**p
        tied = p == 1 and r == 2*b
        if thermal is not None:
            from .arithmetic import thermal_choice
            bigger = thermal_choice(thermal, p) == "hit"
            tied = p == 1 and all(2*n == d for _,n,d in thermal)
        evidence["tied"] = int(tied)
        evidence["offers"] = [["hit" if bigger else "clear", "all"]]
        # The empty suffix contains only the (necessarily clear) preparation.
        if f:
            evidence["offers"].append(["all", "hit"])
    return evidence
