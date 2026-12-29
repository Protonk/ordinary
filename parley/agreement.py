"""Turn one reviewed keep request into a writer and a separate public reader."""
from .futures import tables
from .receipts import examine


def agree(study, record, request, choices=None):
    """Fix one offer per over-budget live state, before presenting a history.

    write(past) returns the mark. read(state, mark, future, question) uses
    only the agreed reply table. An excluded input is outside the experiment.
    A domain error cannot be sent to the reader as an additional mark.
    """
    if type(request) is not int or not 0 <= request < len(study.requests):
        raise ValueError("unknown request")
    req = study.requests[request]
    if req.operation[0] != "keep":
        raise ValueError("expected a keep request")
    data, checked, _ = examine(study, record)
    result = checked["requests"][request]["evidence"]
    start = data.paths[0][0]
    repeated = result["kind"] == "returns"
    blocks = {start: result} if repeated else {b["state"]: b for b in result["blocks"]}
    menus = {s: b["offers"] for s,b in blocks.items() if "offers" in b}
    if choices is None:
        choices = {}
    if (not isinstance(choices, dict) or choices.keys() != menus.keys()
            or any(type(s) is not int or type(i) is not int or not 0 <= i < len(menus[s])
                   for s,i in choices.items())):
        raise ValueError("choose one listed offer for each over-budget state")
    selected = {s: menus[s][i] for s,i in choices.items()}
    if repeated:
        return _repeated_book(data, req, result, selected.get(start, ("all","all")))

    marks, replies = {}, {}
    for table in tables(data, req):
        s = table.state
        plan = selected.get(s, blocks[s])
        columns = plan.get("columns", range(len(table.columns)))
        for i, tag in enumerate(plan["code"]):
            if tag == -1:
                continue
            marks[table.past[i] + (s,)] = tag
            for j in columns:
                suffix, q = table.futures[j]
                replies[s, tag, suffix, req.questions[q]] = table.columns[j][i]
    return _instruments(marks, replies, _path, _path)


def _path(states):
    if not isinstance(states, (list, tuple)) or any(type(s) is not int for s in states):
        raise ValueError("expected a sequence of integer states")
    return tuple(states)


def _instruments(marks, replies, prefix, suffix):
    """Freeze the chosen domains. Neither operation consults the other's inputs."""
    def write(past):
        key = prefix(past)
        if key not in marks:
            raise ValueError("past outside the agreed admission")
        return marks[key]

    def read(state, tag, future, question):
        if type(state) is not int or type(tag) is not int:
            raise ValueError("expected an integer state and tag")
        key = state, tag, suffix(future), question
        if key not in replies:
            raise ValueError("unknown tag or unpromised future or question")
        return replies[key]

    return write, read


def _repeated_book(data, req, result, offer):
    """Compile the two sides separately. Check a supplied word in one pass."""
    silent = set(result["silent"])
    letters = {p: int(i not in silent) for i,p in enumerate(data.paths)}
    start = data.paths[0][0]
    p, f = result["past"], result["future"]
    initial = result["initial"]

    def flags(n, allowed):
        possible = set(letters.values()) if n else {initial}
        return possible if allowed == "all" else possible & {int(allowed == "hit")}

    def scan(n):
        def visit(word):
            value, length = initial, 0
            for length, item in enumerate(word, 1):
                letter = _path(item)
                if length > n or letter not in letters:
                    raise ValueError("unexpected return")
                value |= letters[letter]
            if length != n:
                raise ValueError("missing return")
            return value
        return visit

    marks = {x: x if result["bits"] and "offers" not in result else 0
             for x in flags(p, offer[0])}
    replies = {(start, tag, y, req.questions[0]): x | y
               for x,tag in marks.items() for y in flags(f, offer[1])}
    return _instruments(marks, replies, scan(p), scan(f))
