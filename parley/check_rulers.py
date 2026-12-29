"""Check the tags on every admitted ruler, without choosing new ones."""
from .calibration import budget, experiment, ledger
from .precision import tables
from .review import array, ensure, fields, review_code


def check(data, req, result):
    fields(result, "kind", "cost", "bits", "blocks")
    ensure(result["kind"] == "ruler", "expected a ruler agreement")
    trial = experiment(data, req)
    cost = ledger(trial, req)
    fields(result["cost"], *cost)
    ensure(all(type(result["cost"][k]) is int and result["cost"][k] == v
               for k,v in cost.items()), "incorrect ruler costs")
    groups = list(tables(trial.words, trial.targets))
    blocks = array(result["blocks"], len(groups))
    limit = budget(req)
    need = max(review_code(t, b, limit) for t,b in zip(groups, blocks, strict=True))
    ensure(type(result["bits"]) is int and result["bits"] == need, "wrong ruler price")
    return limit is None or need <= limit
