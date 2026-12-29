"""Check every precision, including failures between two successful widths."""
from fractions import Fraction

from .precision import experiment, fields_sent, formats, resume, tables, transmit
from .radix import FLAGS, Number, answer, cell, normalized, rounded, tail
from .review import array, ensure, fields, integers, review_code
from .syntax import show


def greater(values, req, proof):
    """A claim beyond the sweep must carry its own proof. No search for bounds."""
    if not array(proof):
        return
    _, reader, spec = req.operation
    ensure(req.mode == "design", "unexpected claim beyond a fixed format")
    array(proof, len(values))
    if spec[0] == "mantissa" and len(spec) == 3:
        # Even infinitely many bins cannot separate two equal mantissas.
        by_name = {str(x): x for x in map(normalized, values)}
        ensure(len(by_name) == len(values) and set(proof) == by_name.keys(), "different mantissas")
        order = [by_name[s] for s in proof]
        for x, y in zip(order, order[1:]):
            if not x.sign():  # dedicated zero cell
                continue
            # Divide first by multiplying by the algebraic conjugate.
            # No logarithm or approximate comparison.
            d = Fraction(x.a*x.a-2*x.b*x.b)
            ratio = Number((y.a*x.a-2*y.b*x.b)/d, (y.b*x.a-y.a*x.b)/d)
            ensure(ratio.power(int(spec[2])).shift(-10).sign() >= 0, "insufficient mantissa gap")
        return
    ensure(spec[0] == "nearest" and len(spec) == 4, "unsupported claim beyond the sweep")
    boxes = []
    for x, pair in zip(values, proof):
        a, b = array(pair, 2)
        lo, hi = Number(Fraction(a)), Number(Fraction(b))
        ensure([str(lo), str(hi)] == pair, "noncanonical enclosure")
        ensure(x.shift(-lo.a).sign() >= 0 and x.shift(-hi.a).sign() <= 0, "missed the position")
        for bound in (lo, hi):
            ensure(rounded(bound, "chop", int(spec[1]), int(spec[-1])) == bound,
                   "endpoint outside the last grid")
        if reader == "resume":
            for q in req.questions:
                ensure(cell(lo, q) == cell(hi, q) and answer(lo, q) == answer(x, q),
                       "enclosure crosses an answer boundary")
        boxes.append((lo.a, hi.a))
    if reader != "resume":
        boxes.sort()
        ensure(all(b < c for (_, b), (c, _) in zip(boxes, boxes[1:])), "overlapping decode intervals")


def check(data, req, result):
    fields(result, "kind", "trials", "beyond")
    ensure(result["kind"] == "precision", "expected precision evidence")
    _, reader, spec = req.operation
    values, targets = experiment(data, req)
    greater(values, req, result["beyond"])
    passed = False
    for fmt, trial in zip(formats(spec), array(result["trials"]), strict=True):
        fields(trial, "format", "sent", *(["wrong"] if reader == "resume" else ["blocks", "bits"]))
        sent = fields_sent(fmt, values, reader)
        ensure(trial["format"] == show(fmt) and trial["sent"] == list(sent), "different format or flags")
        words = [transmit(x, fmt, sent) for x in values]
        if fmt[0] == "grs":
            # Check the omitted field against the full expansion on every input.
            p = int(fmt[1])
            for x, w in zip(values, words):
                head, flags = tail(x, p)
                restored = dict(zip(sent, w[2:], strict=True))
                if "sticky" in (fmt[2:] or FLAGS) and "sticky" not in sent:
                    ensure(x.b != 0, "no irrationality certificate")
                    restored["sticky"] = 1
                required = set(fmt[2:] or FLAGS)
                if reader == "resume" and restored.get("sticky") == 1:
                    required.discard("round")
                ensure(w[:2] == (head.numerator, head.denominator) and required <= restored.keys()
                       and all(v == flags[FLAGS.index(f)] for f,v in restored.items()),
                       "incorrect tail reconstruction")
                if reader == "resume":
                    ensure(resume(w, fmt) == rounded(x, "nearest", 2, p), "wrong GRS completion")
        if reader == "resume":
            pair = integers(trial["wrong"])
            if pair:
                i, j = array(pair, 2)
                ensure(0 <= i < len(values) and 0 <= j < len(req.questions), "unknown witness")
                ensure(answer(resume(words[i], fmt), req.questions[j]) != targets[i][j],
                       "no arithmetic disagreement")
            else:
                for w, row in zip(words, targets):
                    y = resume(w, fmt)
                    ensure(tuple(answer(y, q) for q in req.questions) == row, "lost an arithmetic answer")
                passed = True
        else:
            budget = int(reader[1])
            price = max(review_code(table, block, budget)
                        for table, block in zip(tables(words, targets), array(trial["blocks"]), strict=True))
            ensure(type(trial["bits"]) is int and trial["bits"] == price, "wrong extra memory price")
            passed |= price <= budget
    return passed
