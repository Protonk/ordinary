"""Build a departure ruler, determine what crosses the cut, price the remainder."""
from dataclasses import dataclass
from fractions import Fraction

from .futures import encode
from .precision import tables, transmit
from .radix import Number
from .rulers import Laps, film, histories, measured, supplied


@dataclass(frozen=True)
class Trial:
    paths: tuple
    rulers: tuple
    words: tuple
    targets: tuple

    @property
    def length(self):
        return len(self.rulers[0].keys)


def budget(req):
    return int(req.operation[2]) if len(req.operation) == 3 else None


def damaged(source):
    return (isinstance(source, tuple) and isinstance(source[1], tuple)
            and source[1][0] == "one-of")


def observe(source, path, ruler):
    """Movie and preparation are common knowledge, represented by the empty word."""
    if source in ("supplied", ("rebuild", "film")):
        return ()
    if source in ("retained", ("rebuild", "marks")):
        return ruler.keys
    survivor = source[1]
    if isinstance(survivor, str):
        return (path[0] if survivor == "key" else sum(path),)
    if survivor[0] == "readings":
        return tuple(ruler.count(x) for x in survivor[1:])
    if survivor[0] in ("band", "one-of"):
        bands = survivor[1:] if damaged(source) else (survivor,)
        return tuple(ruler.count(b)-ruler.count(a) for _,a,b in bands)
    name, fmt = survivor
    position = Fraction(path[0], ruler.scale) if name == "key" else sum(path)
    return transmit(Number(position), fmt, ())


def experiment(data, req):
    paths = histories(data)
    if isinstance(data, Laps) and len({film(data.n, p) for p in paths}) != 1:
        raise ValueError("the rank and wrap records disagree")
    source = req.operation[1]
    rulers = ((supplied(data),)*len(paths) if source == "supplied" else
              tuple(measured(data, p) for p in paths))
    words = tuple(observe(source, p, r) for p,r in zip(paths, rulers, strict=True))
    # Equal counts at all rational cuts recover each multiplicity by differencing.
    # One column promises that entire instrument, with no choice of label yet.
    if req.questions == (("any",),):
        targets = tuple((r.keys,) for r in rulers)
    elif req.questions[0][0] == "within":
        # Every pair is exactly 1/p apart in sup norm. The first and last
        # laps give the two envelopes at every cut. Pooling gives the midpoint.
        p = len(rulers[0].keys)
        if len(rulers) > 1 and Fraction(req.questions[0][1]) >= Fraction(1, 2*p):
            midpoint = tuple(sorted(rulers[0].keys + rulers[-1].keys))
            targets = ((midpoint,),)*len(rulers)
        else:
            targets = tuple((r.keys,) for r in rulers)
    elif req.questions == (("extend",),):
        targets = tuple((r.append(sum(p)).keys,) for p,r in zip(paths, rulers, strict=True))
    else:
        targets = tuple(tuple(r.count(x) for _,x in req.questions) for r in rulers)
    return Trial(paths, rulers, words, targets)


def ledger(trial, req, code=None):
    """Counts before any concessions. Excludes workspace and packing.

    Fields are integers. Alphabet widths assume a public, fixed-length index.
    The concrete wire format still carries the literal fields.
    """
    source = req.operation[1]
    alphabet = len(set(trial.words))
    table = isinstance(source, tuple) and source[1] != "key"
    keys = 0 if req.questions[0][0] == "below" else len(trial.targets[0][0])
    result = {
        "departures": 0 if source == "supplied" else trial.length,
        "rulers": len(set(trial.rulers)),
        "fields": len(trial.words[0]),
        "payloads": alphabet,
        "payload_bits": (alphabet-1).bit_length(),
        "reply_rows": len(set(zip(trial.words, trial.targets))) if table else 0,
        "replay_steps": trial.length-1 if source == ("rebuild", "key") else 0,
        "query_comparisons": keys.bit_length(),
    }
    if damaged(source):
        from .damage import decoding
        survivors = {reading for word in trial.words for reading in enumerate(word)}
        result.update(survivors=len(survivors), survivor_bits=(len(survivors)-1).bit_length(),
                      reply_rows=len(dict(decoding(trial, code))))
    result["reply_entries"] = result["reply_rows"] * (keys or len(req.questions))
    return result


def plan(data, req):
    trial = experiment(data, req)
    if damaged(req.operation[1]):
        from .damage import design
        code, bound = design(trial)
        return {"kind": "ruler", "cost": ledger(trial, req, code), "bits": max(code).bit_length(),
                "code": code, "bound": bound}
    blocks, width = [], 0
    for table in tables(trial.words, trial.targets):
        row, bits = encode(table, budget(req))
        blocks.append({"state": list(table.state), **row})
        width = max(width, bits)
    return {"kind": "ruler", "cost": ledger(trial, req), "bits": width, "blocks": blocks}
