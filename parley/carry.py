"""Successive registrations. Each edge of a plan must work on its own inputs."""
from dataclasses import dataclass
from fractions import Fraction
from hashlib import sha256
import json

from .arithmetic import linear


@dataclass(frozen=True)
class Slips:
    # Each entry names an attempt, its configuration and the polynomial
    # weight of a hold in units of one signed slip.
    steps: tuple
    end: int | None = None

    @property
    def size(self):
        if self.end is not None:
            from .rulers import histories
            return len(histories(self))
        return (3 if self.steps[0][2] else 2)**len(self.steps)

    def restrict(self, conditions):
        if not conditions:
            return self
        match conditions:
            case (("net", value),):
                n, x = len(self.steps), int(value)
                if abs(x) <= n and (self.steps[0][2] or (n-x) % 2 == 0):
                    return Slips(self.steps, x)
        raise ValueError("expected one reachable final displacement")

    def identity(self):
        if self.end is not None:
            payload = json.dumps([self.steps, self.end]).encode()
            return "slips-at-v1:" + sha256(payload).hexdigest()
        return "slips-v1:" + sha256(json.dumps(self.steps).encode()).hexdigest()


def slips(raw, record):
    window = record == "window"
    visits = [(128, 495), (130, 367), (131, 367), (133, 2415), (134, 2415)] if window else [(2, 250)]
    if [(step["t"], step["s"]) for step in raw["steps"]] != visits:
        raise ValueError("different opportunities")
    steps = []
    for step in raw["steps"]:
        s, edges = step["s"], step["edges"]
        code = 12 if window else 14
        if ([e["code"] for e in edges] != [code, code+1] + ([-1] if window else [])
                or [e["slip"] for e in edges[:2]] != [1, -1]
                or any(e["to"] != s or e["heat12"] for e in edges)
                or any(e["weight"] != [[0, 1]] for e in edges[:2])):
            raise ValueError("expected two equal signed weights on just one row")
        hold = tuple(map(tuple, edges[2]["weight"])) if window else ()
        if window and (not hold or edges[2]["slip"] or sum(c for _,c in hold) <= 0
                       or any((k == 0) != (c > 0) for k,c in hold)):
            raise ValueError("expected the positive residual hold")
        steps.append((step["t"], s, hold))
    if not window:
        t, s, hold = steps[0]
        steps = [(t+i, s, hold) for i in range(int(record))]
    return Slips(tuple(steps))


def value(mark, x):
    if mark == ("none",):
        return ()
    fields = {"net": x, "square": x*x, "home": int(x == 0)}
    return tuple(fields[k] for k in mark)


def slip_record(data, mark, path):
    """A ruler has one integer per earlier opportunity, in sorted order."""
    from .rulers import departures
    if "ruler" not in mark:
        return value(mark, sum(path))
    i = mark.index("ruler")
    x = sum(path)
    keys = tuple(sorted(departures(data, path)))
    return value(mark[:i], x) + keys + value(mark[i+1:], x)


def prefix(data, mark, path):
    if mark == ("none",):
        return ()
    test = data.test(mark[-1])
    if mark[0] == "at":
        return (int(test(path[int(mark[1])])),)
    hits = [i for i,s in enumerate(path) if test(s)]
    return ({"visits": len(hits), "ever": int(bool(hits)),
             "first": hits[0] if hits else -1}[mark[0]],)


def stages(data, req):
    """Public stage order is implicit. Previous records can never be reread."""
    previous, start = ("none",), 0
    for i, mark in enumerate(req.questions):
        if isinstance(data, Slips):
            t, _, hold = data.steps[i]
            # For scalar questions the cumulative current is sufficient.
            # A departure multiset can depend on the entire prefix.
            domain = range(-i, i+1, 1 if hold else 2)
            if req.weights == "thermal":
                yield t, (domain, previous, mark, hold)
            elif "ruler" in previous or "ruler" in mark:
                from .rulers import histories
                yield t, [(slip_record(data, previous, p[:-1]) + p[-1:], slip_record(data, mark, p), p)
                          for p in histories(Slips(data.steps[:i+1]))]
            else:
                yield t, [(value(previous, x) + (a,), value(mark, x+a), (x, a))
                          for x in domain for a in ((-1, 0, 1) if hold else (-1, 1))]
        else:
            t = int(req.operation[i+1])
            yield t, [(prefix(data, previous, p[:start+1]) + p[start:t+1],
                       prefix(data, mark, p[:t+1]), p[:t+1]) for p in data.paths]
            start = t
        previous = mark


def register(cases):
    table, source = {}, {}
    for i, (key, out, _) in enumerate(cases):
        if key in table and table[key] != out:
            return {"pair": [source[key], i]}
        table[key], source[key] = out, i
    return {"table": [[list(k), list(v)] for k,v in sorted(table.items())]}


def affine(domain, previous, mark, hold):
    # On each point mass, solve for the sum on the two signed branches
    # and (if present) the value on a hold. A relation defeating either
    # coefficient will be checked on the actual normalized law.
    rows = [(1,) + value(previous, x) for x in domain]
    forms = []
    for j in range(len(value(mark, 0))):
        maps = []
        for shifts in ([(-1,1), (0,)] if hold else [(-1,1)]):
            target = [sum(value(mark, x+a)[j] for a in shifts) for x in domain]
            equations = [{k: Fraction(v) for k,v in enumerate(row) if v} for row in rows]
            kind, result = linear(equations, target)
            if kind == "exchange":
                return {"difference": [[domain[i], n] for i,n in sorted(result.items())], "field": j}
            maps.append([str(result.get(k, 0)) for k in range(len(rows[0]))])
        forms.append(maps)
    return {"forms": forms}


def plan(data, req):
    steps = []
    for _, inputs in stages(data, req):
        update = affine(*inputs) if req.weights == "thermal" else register(inputs)
        steps.append(update)
        if "pair" in update or "difference" in update:
            break
    return {"kind": "carry", "steps": steps}


def evaluate(steps, segments):
    """Execute a checked pathwise plan with only the new segments, in order."""
    record = ()
    for step, segment in zip(steps, segments, strict=True):
        table = {tuple(k): tuple(v) for k,v in step["table"]}
        key = record + tuple(segment)
        if any(type(v) is not int for v in key) or key not in table:
            raise ValueError("segment outside the agreement")
        record = table[key]
        yield record


def execute(data, steps):
    """Compose checked mean updates. Return numerators and common denominator
    as sparse rational polynomials in z, without any displacement histories.
    """
    def combine(forms, vector, hold):
        result = {}
        for form, scale in zip(forms, [[(0, 1)], hold]):
            for c, term in zip(form, vector, strict=True):
                for k, v in term.items():
                    for p, b in scale:
                        result[k+p] = result.get(k+p, 0) + Fraction(c)*v*b
        return {k: v for k,v in result.items() if v}

    vector = [{0: Fraction(1)}]
    for (_, _, hold), step in zip(data.steps, steps, strict=True):
        denominator = combine([["2"], ["1"]], vector[:1], hold)
        vector = [denominator] + [combine(maps, vector, hold) for maps in step["forms"]]
    return vector[1:], vector[0]
