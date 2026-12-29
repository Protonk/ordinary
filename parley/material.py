"""Read admitted paths from the actual material and attach exact integer costs."""
from dataclasses import dataclass
from functools import lru_cache
from hashlib import sha256
import json
from pathlib import Path
import subprocess


# Published comparison at 16b0fefa557801fbca9ea8d7aa7e3dd47d4e92eb.
# Bind counts to full paths, including both forks, rather than enumeration order.
CENSUS = {
    (122, 634, 762, 634, 1658, 1146, 122): 12,
    (122, 634, 762, 634, 1658, 634, 122): 18,
    (122, 1146, 1274, 1146, 1658, 1146, 122): 24,
    (122, 1146, 1274, 1146, 1658, 634, 122): 13,
}


@dataclass(frozen=True)
class Support:
    paths: tuple[tuple[int, ...], ...]
    ordered: frozenset[int]
    opened: frozenset[int]
    uphill: tuple[int, ...]
    seeds: tuple[int, ...]

    @property
    def size(self):
        return len(self.paths)

    def identity(self):
        """Bind indices to the ordered experiment, independent of the git checkout."""
        content = [self.paths, sorted(self.ordered), sorted(self.opened), self.uphill, self.seeds]
        raw = json.dumps(content, separators=(",", ":")).encode("ascii")
        return "strip-v1:" + sha256(raw).hexdigest()

    def restrict(self, conditions):
        if not conditions:
            return self
        keep = [i for i,p in enumerate(self.paths)
                if all(self.test(event)(p[int(t)]) for _,t,event in conditions)]
        if not keep:
            raise ValueError("admission conditions exclude every path")
        return Support(tuple(self.paths[i] for i in keep), self.ordered, self.opened,
                       tuple(self.uphill[i] for i in keep), tuple(self.seeds[i] for i in keep)
                       if self.seeds else ())

    def test(self, event):
        if event == "ordered":
            return self.ordered.__contains__
        if event == "open":
            return self.opened.__contains__
        if event[0] == "large":
            mask = 1 << int(event[1])
            return lambda s: bool(s & mask)
        raise ValueError("unknown event")

    def scores(self, question):
        test = self.test(question[-1])
        def value(path):
            match question[0]:
                case "at":
                    return int(test(path[int(question[1])]))
                case "first":
                    return next((t for t, s in enumerate(path) if test(s)), -1)
                case "visits":
                    return sum(map(test, path))
                case "ever":
                    return int(any(map(test, path)))
                case _:
                    raise ValueError("unknown score")
        return [value(p) for p in self.paths]


def support(raw, family, record, apparatus):
    """The weight formula below is licensed only for six accepted site flips."""
    energy = {int(s): e for s, e in raw["energy12"].items()}
    paths = tuple(map(tuple, raw["paths"]))
    start = {"astra": 122, "home": 2426, "mounting": 347, "fossil": 90}[family]
    if not paths or len(set(paths)) != len(paths):
        raise ValueError("expected distinct nonempty paths")
    for p in paths:
        if (len(p) != 7 or any(type(s) is not int or not 0 < s < 4096 for s in p)
                or p[0] != start or p[-1] != start
                or any((a ^ b).bit_count() != 1 for a, b in zip(p, p[1:]))):
            raise ValueError("expected six flips returning to the preparation")
    states = set().union(*paths)
    if (energy.keys() != states or any(type(x) is not int for x in energy.values())
            or any(type(s) is not int or s not in states for s in raw["ordered"] + raw["open"])):
        raise ValueError("invalid material readings")
    uphill = tuple(sum(max(0, energy[b] - energy[a]) for a, b in zip(p, p[1:])) for p in paths)
    if family == "fossil" and record != "strain":
        # The mask identifies both visits. The intervening impression
        # may be at 9 or 11, even with every gate supplied.
        visitors = (8,) if record == "gates" else (8, 10)
        def route(i, j, k):
            path = [90]
            for site in (i, j, i, k, j, k):
                path.append(path[-1] ^ (1 << site))
            return tuple(path)
        if (set(paths) != {route(i, j, k) for i in visitors for j in (9, 11)
                           for k in visitors} or any(cost != 30 for cost in uphill)):
            raise ValueError("the six-move fossil experiment changed")
    if family == "mounting":
        # An independent description of the admission. The lead at the
        # intermediate return is hidden. Only two visits via 7 leave it up.
        expected = {(347, a, a-64, a, 347, b, 347)
                    for a in (379, 475) for b in (379, 475)
                    if record == "gates" or a != 475 or b != 475}
        if (record not in ("gates", "seated") or set(paths) != expected
                or any(cost != 71 for cost in uphill)):
            raise ValueError("the six-move mounting experiment changed")
    if (family, record) == ("astra", "rows+bonds"):
        for p in paths:
            addresses = sorted((a ^ b).bit_length()-1 for a, b in zip(p, p[1:]))
            if addresses != [7, 7, 9, 9, 10, 10]:
                raise ValueError("Astra proposal multiplicities changed")
        if uphill != (39,)*4:
            raise ValueError("expected the four equal-cost Astra returns")
    if "seeds" in raw:
        raise ValueError("census data may only come from the archived table")
    seeds = ()
    if apparatus == "recorded-census":
        if (family, record) != ("astra", "rows+bonds") or set(paths) != set(CENSUS):
            raise ValueError("the archived census requires the four original Astra paths")
        seeds = tuple(CENSUS[p] for p in paths)
    elif apparatus != "exact":
        raise ValueError("unknown apparatus")
    return Support(paths, frozenset(raw["ordered"]), frozenset(raw["open"]),
                   uphill, tuple(seeds or ()))


@lru_cache(maxsize=None)
def load(family, record, apparatus):
    cmd = ["deno", "run", "strip.mjs", family, record]
    raw = json.loads(subprocess.check_output(cmd, cwd=Path(__file__).resolve().parent))
    if family == "slips" and apparatus == "exact":
        from .carry import slips
        return slips(raw,record)
    return support(raw, family, record, apparatus)
