"""Check every precision, including failures between two successful widths."""
from .precision import beyond, experiment, fields_sent, formats, resume, tables, transmit
from .radix import FLAGS, answer, rounded, tail
from .review import array, ensure, fields, integers, review_code
from .syntax import show


def check(data, req, result):
    fields(result, "kind", "trials", "beyond")
    ensure(result["kind"] == "precision", "expected precision evidence")
    _, reader, spec = req.operation
    values, targets = experiment(data, req)
    ensure(result["beyond"] == beyond(values, req), "wrong enclosure for greater precisions")
    passed = False
    for fmt, trial in zip(formats(spec), array(result["trials"]), strict=True):
        fields(trial, "format", "sent", *(["wrong"] if reader == "resume" else ["blocks", "bits"]))
        sent = fields_sent(fmt, values)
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
                ensure(w[:2] == (head.numerator, head.denominator)
                       and all(restored[f] == flags[FLAGS.index(f)] for f in (fmt[2:] or FLAGS)),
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
