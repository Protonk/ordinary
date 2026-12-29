"""Read admitted paths from the actual material and attach exact integer costs."""
from dataclasses import dataclass
from functools import lru_cache
import json
from pathlib import Path
import subprocess


@dataclass(frozen=True)
class Support:
    paths: tuple[tuple[int, ...], ...]
    ordered: frozenset[int]
    opened: frozenset[int]
    uphill: tuple[int, ...]
    seeds: tuple[int, ...]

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


@lru_cache(maxsize=None)
def load(family, record, apparatus):
    cmd = ["deno", "run", "strip.mjs", family, record]
    if apparatus == "all-seeds":
        cmd.append("--census")
    raw = json.loads(subprocess.check_output(cmd, cwd=Path(__file__).resolve().parent))
    energy = {int(s): e for s, e in raw["energy12"].items()}
    paths = tuple(map(tuple, raw["paths"]))
    if not paths or len(set(paths)) != len(paths) or not all(len(p) == 7 for p in paths):
        raise ValueError("invalid support")
    uphill = tuple(sum(max(0, energy[b] - energy[a]) for a, b in zip(p, p[1:])) for p in paths)
    return Support(paths, frozenset(raw["ordered"]), frozenset(raw["open"]),
                   uphill, tuple(raw["seeds"] or ()))
