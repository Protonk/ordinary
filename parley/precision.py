"""One changed observation at a cut. Compare decoding with resuming."""
from dataclasses import dataclass
from fractions import Fraction
from hashlib import sha256
import json

from .carry import Slips
from .futures import Table, encode
from .radix import FLAGS, ROOT, Number, advance, answer, finish, tail
from .syntax import show


@dataclass(frozen=True)
class Walk:
    start: Number
    paths: tuple

    @property
    def size(self):
        return len(self.paths)

    def identity(self):
        content = [str(self.start), self.paths, [str(advance(self.start, p)) for p in self.paths]]
        return "walk-v1:" + sha256(json.dumps(content).encode()).hexdigest()


def walk(study):
    start = ROOT if study.record == "sqrt2" else Number(Fraction(study.record))
    return Walk(start, study.conditions)


def positions(data):
    """The writer sees the exact number at the cut. Routes to it have gone."""
    if isinstance(data, Slips):
        n = len(data.steps)
        return tuple(Number(i) for i in range(-n, n+1, 1 if data.steps[0][2] else 2))
    return tuple(dict.fromkeys(advance(data.start, p) for p in data.paths))


def formats(spec):
    """Expand the one allowed finite sweep, including inside a route."""
    route = spec[1:] if spec[0] == "via" else (spec,)
    for i, step in enumerate(route):
        if step[0] != "grs" and len(step) == 4:
            for p in range(int(step[2]), int(step[3])+1):
                fmt = (*step[:2], str(p))
                yield ("via", *route[:i], fmt, *route[i+1:]) if spec[0] == "via" else fmt
            return
    yield spec


def fields_sent(fmt, values):
    if fmt[0] != "grs":
        return ()
    fields = fmt[2:] or FLAGS
    # Every nonzero coefficient of √2 precludes *every* finite binary
    # expansion. A rounded step in the past can invalidate the premise.
    if fields[-1] == "sticky" and all(x.b for x in values):
        return fields[:-1]
    return fields


def transmit(x, fmt, sent):
    """Canonical rational wire representation followed by the paid flags."""
    if fmt[0] == "grs":
        value, bits = tail(x, int(fmt[1]), sticky="sticky" in sent)
        flags = tuple(bits[FLAGS.index(name)] for name in sent)
    else:
        value = advance(x, fmt[1:] if fmt[0] == "via" else (fmt,)).a
        flags = ()
    return (value.numerator, value.denominator, *flags)


def resume(word, fmt):
    n, d, *flags = word
    value = Fraction(n, d)
    if fmt[0] == "grs":
        # Only full GRS requests can resume. A missing S is certified one.
        if len(flags) == 2:
            flags.append(1)
        return finish(value, int(fmt[1]), *flags)
    return Number(value)


def tables(words, targets):
    groups = {}
    for i, w in enumerate(words):
        groups.setdefault(w, []).append(i)
    questions = tuple(range(len(targets[0])))
    for w, rows in groups.items():
        yield Table(w, tuple(rows), questions,
                    tuple(tuple(targets[i][j] for i in rows) for j in questions))


def experiment(data, req):
    values = positions(data)
    targets = tuple(tuple(answer(x, q) for q in req.questions) for x in values)
    return values, targets


def plan(data, req):
    values, targets = experiment(data, req)
    _, reader, spec = req.operation
    trials = []
    for fmt in formats(spec):
        sent = fields_sent(fmt, values)
        words = [transmit(x, fmt, sent) for x in values]
        trial = {"format": show(fmt), "sent": list(sent)}
        if reader == "resume":
            trial["wrong"] = next(([i, j] for i, w in enumerate(words)
                                   for j, q in enumerate(req.questions)
                                   if answer(resume(w, fmt), q) != targets[i][j]), [])
        else:
            blocks, price = [], 0
            for table in tables(words, targets):
                code, bits = encode(table, int(reader[1]))
                blocks.append({"state": list(table.state), **code})
                price = max(price, bits)
            trial.update(blocks=blocks, bits=price)
        trials.append(trial)
    return {"kind": "precision", "trials": trials, "beyond": beyond(values, req)}


def beyond(values, req):
    """A sufficient test for all greater precisions, additional to the sweep."""
    from .radix import cell, enclosure
    _, reader, fmt = req.operation
    if req.mode != "design" or fmt[0] != "nearest" or len(fmt) != 4:
        return []
    boxes = [enclosure(x, int(fmt[1]), int(fmt[3])) for x in values]
    if reader == "resume":
        # All admitted steps are monotone. Sticky has disconnected level sets.
        for q in req.questions:
            if q[0] == "sticky" or any(cell(a, q) != cell(b, q) for a, b in boxes):
                return []
    else:
        # A separate closed interval per position gives a decoder with no tag.
        ordered = sorted(boxes, key=lambda pair: pair[0].a)
        if any(b.a >= c.a for (_, b), (c, _) in zip(ordered, ordered[1:])):
            return []
    return [[str(a), str(b)] for a, b in boxes]
