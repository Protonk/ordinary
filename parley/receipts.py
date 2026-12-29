"""Bind one study to its ordered support and verify every claim before use."""
import json

from .material import load
from .review import array, ensure, fields, review
from .semantics import solve
from .syntax import show


def unique_object(pairs):
    obj = dict(pairs)
    ensure(len(obj) == len(pairs), "duplicate JSON key")
    return obj


def read_receipts(text):
    return array(json.loads(text, object_pairs_hook=unique_object))


_NEW = object()


def examine(study, record=_NEW):
    """Supply a record to check existing evidence without calling the solver."""
    ok = True
    binding = [study.name, study.family, study.record, study.weights, study.apparatus, *map(show,study.conditions)]
    if record is not _NEW:
        fields(record, "study", "support", "requests")
        ensure(record["study"] == binding, "study changed")
        prior = array(record["requests"], len(study.requests))
    if study.family == "walk":
        from .precision import walk
        data = walk(study)
    elif study.family == "laps":
        from .rulers import Laps, native_laps
        n = int(study.record)
        data = Laps(n, native_laps(n))
    else:
        data = load(study.family, study.record, study.apparatus).restrict(study.conditions)
    identity = data.identity()
    if record is not _NEW:
        ensure(record["support"] == identity, "different histories, order, readings or weights")
    answers = []
    for i, req in enumerate(study.requests):
        # A changed ask/require policy can review the very same evidence.
        mode = "design" if req.mode == "design" else "check"
        claim = show((mode, req.operation, *req.questions))
        if record is _NEW:
            evidence = solve(data, req)
        else:
            fields(prior[i], "claim", "verdict", "evidence")
            ensure(prior[i]["claim"] == claim, "question or observation changed")
            evidence = prior[i]["evidence"]
        passed = review(data, req, evidence)
        verdict = "met" if passed else "unmet"
        if req.operation == ("mean",) and not data.seeds:
            verdict = "value"
        if record is not _NEW:
            ensure(prior[i]["verdict"] == verdict, "wrong verdict")
        answers.append({"claim": claim, "verdict": verdict, "evidence": evidence})
        if not passed and req.mode != "ask":
            ok = False
    return data, {"study": binding, "support": identity, "requests": answers}, ok
