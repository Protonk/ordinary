"""Compile a checked request into a writer and a separate public reader."""
from .futures import tables
from .receipts import examine


def _selection(blocks, choices, valid):
    menus = {s: b["offers"] for s,b in blocks.items() if "offers" in b}
    if choices is None:
        choices = {}
    if (not isinstance(choices, dict) or choices.keys() != menus.keys()
            or any(not valid(s) or type(i) is not int or not 0 <= i < len(menus[s])
                   for s,i in choices.items())):
        raise ValueError("choose one listed offer for each over-budget state")
    return {s: menus[s][i] for s,i in choices.items()}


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
    selected = _selection(blocks, choices, lambda s: type(s) is int)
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


def _word(word):
    return type(word) is tuple and all(type(i) is int for i in word)


def agree_precision(study, record, request, trial=None, choices=None):
    """Commit to a conversion, and any concessions, before seeing the number.

    write(exact_position) -> (word, tag). read(word, tag, question) has
    no position, route trace or access to the writer.
    """
    from .precision import experiment, formats, resume, tables, transmit
    from .radix import Number, answer

    if type(request) is not int or not 0 <= request < len(study.requests):
        raise ValueError("unknown request")
    req = study.requests[request]
    if req.operation[0] != "precision":
        raise ValueError("expected a precision request")
    data, checked, _ = examine(study, record)
    trials = checked["requests"][request]["evidence"]["trials"]
    if trial is None and len(trials) == 1:
        trial = 0
    if type(trial) is not int or not 0 <= trial < len(trials):
        raise ValueError("choose a listed trial before observing the number")
    plan = trials[trial]
    fmt = tuple(formats(req.operation[2]))[trial]
    sent, questions = tuple(plan["sent"]), req.questions
    values, targets = experiment(data, req)
    words = tuple(transmit(x, fmt, sent) for x in values)
    if req.operation[1] == "resume":
        if plan["wrong"] or choices is not None:
            raise ValueError("no arithmetic agreement")
        tags = dict.fromkeys(values, 0)
        domain = frozenset(words)

        def read(word, tag, question):
            if (not _word(word) or word not in domain or type(tag) is not int or tag != 0
                    or question not in questions):
                raise ValueError("outside the arithmetic agreement")
            return answer(resume(word, fmt), question)
    else:
        blocks = {tuple(b["state"]): b for b in plan["blocks"]}
        selected = _selection(blocks, choices, _word)
        tags, replies = {}, {}
        for table in tables(words, targets):
            w = table.state
            deal = selected.get(w, blocks[w])
            for i, tag in zip(table.past, deal["code"], strict=True):
                if tag == -1:
                    continue
                tags[values[i]] = tag
                for j in deal.get("columns", range(len(questions))):
                    replies[w, tag, questions[j]] = targets[i][j]

        def read(word, tag, question):
            if (not _word(word) or type(tag) is not int or question not in questions
                    or (word, tag, question) not in replies):
                raise ValueError("outside the decoding agreement")
            return replies[word, tag, question]

    def write(x):
        if type(x) is int:
            x = Number(x)
        if type(x) is not Number or x not in tags:
            raise ValueError("position outside the agreement")
        return transmit(x, fmt, sent), tags[x]

    return write, read


def agree_ruler(study, record, request, choices=None):
    """Compile one checked agreement. Return a writer and a stand-alone reader.

    write(path) -> word, tag. read(word, tag) -> instrument. The reader may
    be sent away before a path is chosen. Its public tables are fixed then.
    With one-of, read(word.keep(index), tag) after damage.
    """
    from .calibration import damaged, experiment
    from .ruler_reader import Reader

    if type(request) is not int or not 0 <= request < len(study.requests):
        raise ValueError("unknown request")
    req = study.requests[request]
    if req.operation[0] != "ruler":
        raise ValueError("expected a ruler request")
    data, checked, _ = examine(study, record)
    result = checked["requests"][request]["evidence"]
    trial = experiment(data, req)
    source = req.operation[1]
    scale = trial.rulers[0].scale
    if damaged(source):
        if choices is not None or checked["requests"][request]["verdict"] != "met":
            raise ValueError("no agreement for this damage budget")
        marks, replies = _damage_book(trial, req, result, scale)
        domain = frozenset(replies)
    else:
        marks, replies = _ruler_book(trial, req, result, scale, choices)
        domain = frozenset(marks.values())

    def write(path):
        key = _path(path)
        if key not in marks:
            raise ValueError("history outside the ruler agreement")
        return marks[key]

    reference = trial.rulers[0] if source == "supplied" else None
    reader = Reader(scale, trial.length, req.questions, source, reference,
                    domain, tuple(sorted(replies.items())))
    return write, reader


def _ruler_book(trial, req, result, scale, choices):
    from .precision import tables
    from .ruler_reader import instrument
    source = req.operation[1]
    blocks = {tuple(b["state"]): b for b in result["blocks"]}
    selected = _selection(blocks, choices, _word)
    marks, replies = {}, {}
    for table in tables(trial.words, trial.targets):
        word = table.state
        deal = selected.get(word, blocks[word])
        columns = deal.get("columns", range(len(req.questions)))
        for i, tag in zip(table.past, deal["code"], strict=True):
            if tag == -1:
                continue
            marks[trial.paths[i]] = word, tag
            if isinstance(source, tuple) and source[1] != "key":
                replies[word, tag] = instrument(scale, trial.length, req.questions,
                                                trial.targets[i], columns)

    return marks, replies


def _damage_book(trial, req, result, scale):
    from .damage import decoding, rows
    from .ruler_reader import Bands, instrument
    code = result["code"]
    tags = dict(zip(rows(trial), code, strict=True))
    marks = {p: (Bands(word), tags[word, target])
             for p,word,target in zip(trial.paths, trial.words, trial.targets, strict=True)}
    replies = {key: instrument(scale, trial.length, req.questions, target, range(len(req.questions)))
               for key,target in decoding(trial, code)}
    return marks, replies
