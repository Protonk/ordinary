"""A study is data. Read every form before calculating."""
from dataclasses import dataclass
from fractions import Fraction
import re


@dataclass(frozen=True)
class Request:
    mode: str
    operation: tuple
    questions: tuple
    weights: str


@dataclass(frozen=True)
class Study:
    name: str
    family: str
    record: str
    weights: str
    apparatus: str
    requests: tuple[Request, ...]
    conditions: tuple


def forms(text):
    stack = [[]]
    for token in re.findall(r"\(|\)|[^\s()]+", re.sub(r";[^\n]*", "", text)):
        if token == "(":
            stack.append([])
        elif token == ")":
            if len(stack) == 1:
                raise ValueError("unexpected closing parenthesis")
            form = tuple(stack.pop())
            stack[-1].append(form)
        else:
            stack[-1].append(token)
    if len(stack) != 1 or not stack[0]:
        raise ValueError("incomplete or empty study")
    return stack[0]


def show(x):
    return "(" + " ".join(map(show, x)) + ")" if isinstance(x, tuple) else str(x)


def number(token, hi):
    if token not in map(str, range(hi + 1)):
        raise ValueError(f"expected an integer from 0 to {hi}, got {show(token)}")
    return int(token)


def question(form):
    match form:
        case ("at", t, event):
            number(t, 6)
        case ("visits" | "ever" | "first", event):
            pass
        case _:
            raise ValueError(f"unknown question {show(form)}")
    match event:
        case "ordered" | "open":
            return form
        case ("large", i):
            number(i, 11)
            return form
        case _:
            raise ValueError(f"unknown event {show(event)}")


def natural(token):
    if not (isinstance(token, str) and re.fullmatch(r"0|[1-9][0-9]*", token)):
        raise ValueError(f"expected a nonnegative integer, got {show(token)}")
    return int(token)


def request(form, weights):
    match form:
        case ("ask" | "require" | "design" as mode, ("keep", cut, *budget) as op, q, *others):
            if len(budget) != int(mode != "design"):
                raise ValueError("keep needs a cut and a bit budget unless designing")
            if budget:
                natural(budget[0])
            match cut:
                case ("returns", past, future):
                    natural(past)
                    natural(future)
                    if others or question(q)[0] != "ever":
                        raise ValueError("a repeated cut expects one ever question")
                    return Request(mode, op, (q,), weights)
                case _:
                    if weights != "any":
                        raise ValueError("a single cut requires any weights")
                    t = number(cut, 6)
            questions = (q, *others)
            if len(set(questions)) != len(questions):
                raise ValueError("repeated future question")
            for item in questions:
                match item:
                    case ("when", ("at", time, _) as guard, body):
                        question(guard)
                        if int(time) <= t:
                            raise ValueError("a future guard must be strictly after the cut")
                        question(body)
                    case _:
                        question(item)
            return Request(mode, op, questions, weights)
        case ("ask" | "require" | "design" as mode, tuple() as op, q):
            q = question(q)
        case _:
            raise ValueError(f"expected an operation and a question in {show(form)}")
    match op:
        case ("forget", "labels") if weights == "any" and mode != "design":
            pass
        case ("latch", *args) if weights == "any" and q[0] == "first":
            if args and args[0] in ("odd", "clock", "population"):
                args = args[1:]
            indices = [number(i, 11) for i in args]
            if (mode == "design" and args) or len(set(indices)) != len(indices):
                raise ValueError("use distinct fixed sites, or omit them for design")
        case ("mean",) if weights == "thermal" and mode != "design":
            pass
        case _:
            raise ValueError(f"unsupported operation, question or weights in {show(form)}")
    return Request(mode, op, (q,), weights)


def carry(form, family, record, weights):
    match form:
        case ("ask" | "require" as mode, ("carry", *cuts) as op, first, *more):
            marks = (first, *more)
        case _:
            raise ValueError("expected a carry request")
    if family == "slips":
        length = 5 if record == "window" else natural(record)
        if cuts or len(marks) != length:
            raise ValueError("supply one record per opportunity")
        for m in marks:
            if m == ("none",):
                continue
            if (not isinstance(m, tuple) or not m or len(set(m)) != len(m)
                    or any(x not in ("net", "square", "home", "ruler") for x in m)):
                raise ValueError(f"unknown displacement record {show(m)}")
            if "ruler" in m and weights != "any":
                raise ValueError("carry a ruler on individual histories with any weights")
    else:
        times = [number(t, 6) for t in cuts]
        if (weights != "any" or len(marks) != len(times) or not times[0]
                or times != sorted(set(times))):
            raise ValueError("use increasing positive cuts and one record per cut with any weights")
        for m,t in zip(marks,times):
            if m != ("none",) and question(m)[0] == "at" and int(m[1]) > t:
                raise ValueError("cannot register a later reading")
    return Request(mode, op, marks, weights)


def conversion(op, sweep=False):
    match op:
        case ("nearest" | "chop" | "odd" as mode, base, p, *end):
            if (natural(base) < 2 or (mode == "odd" and base != "2") or not natural(p)
                    or (end and (not sweep or len(end) != 1 or natural(end[0]) < int(p)))):
                raise ValueError(f"invalid radix or precision in {show(op)}")
            return bool(end)
        case _:
            raise ValueError(f"expected a conversion in {show(op)}")


def instructions(word):
    if not isinstance(word, tuple):
        raise ValueError("expected an arithmetic path")
    for op in word:
        if op not in ("inc", "dec", "half", "double"):
            conversion(op)


def precision(form, weights):
    match form:
        case ("ask" | "require" | "design" as mode, ("precision", reader, fmt) as op, q, *others):
            questions = (q, *others)
        case _:
            raise ValueError("expected a precision request")
    if weights != "any" or len(set(questions)) != len(questions):
        raise ValueError("precision needs distinct questions and any weights")
    match reader:
        case ("decode", bits):
            natural(bits)
        case "resume":
            pass
        case _:
            raise ValueError("use (decode bits) or resume")
    match fmt:
        case ("mantissa", *bins):
            if (reader == "resume" or len(bins) > (2 if mode == "design" else 1)
                    or any(not natural(k) for k in bins)
                    or (len(bins) == 2 and int(bins[0]) > int(bins[1]))):
                raise ValueError("decode an exact mantissa or use positive increasing bin counts")
        case ("grs", p, *flags):
            from .radix import FLAGS
            if (not natural(p) or flags != [f for f in FLAGS if f in flags]
                    or (reader == "resume" and flags and tuple(flags) != FLAGS)):
                raise ValueError("supply GRS fields in order, all three to resume")
        case ("via", first, second, *more):
            if sum(conversion(x, mode == "design") for x in (first, second, *more)) > 1:
                raise ValueError("vary at most one conversion in a route")
        case _:
            conversion(fmt, mode == "design")
    for item in questions:
        match item:
            case ("value" | "sign" | "digit", *steps):
                pass
            case ("bin" | "sticky", n, *steps) if natural(n):
                pass
            case _:
                raise ValueError(f"unknown arithmetic question {show(item)}")
        instructions(tuple(steps))
    return Request(mode, op, questions, weights)


def ruler(form, family, weights):
    from .rulers import parse_label

    def band(item):
        match item:
            case ("band", lo, hi):
                a, b = parse_label(lo), parse_label(hi)
                if isinstance(a, Fraction) and isinstance(b, Fraction) and a < b:
                    return a, b
        raise ValueError("a band needs two increasing rational endpoints")

    match form:
        case ("ask" | "require" | "design" as mode, ("ruler", source, *budget) as op, q, *more):
            questions = (q, *more)
        case _:
            raise ValueError("expected a ruler request")
    if weights != "any" or family not in ("laps", "slips"):
        raise ValueError("departure rulers require laps or slips and any weights")
    match source:
        case "supplied" | "retained":
            if budget or mode == "design":
                raise ValueError("ask or require a fixed ruler without a tag")
        case ("rebuild", survivor):
            if len(budget) != int(mode != "design"):
                raise ValueError("specify a tag budget unless designing")
            if budget:
                natural(budget[0])
            position = "key" if family == "laps" else "net"
            match survivor:
                case "film":
                    pass
                case "marks" if family == "slips":
                    pass
                case str(name) if name == position:
                    pass
                case (name, fmt) if name == position:
                    conversion(fmt)
                case ("readings", first, *others):
                    labels = tuple(map(parse_label, (first, *others)))
                    if len(set(labels)) != len(labels):
                        raise ValueError("repeated surviving reading")
                case ("band", _, _):
                    band(survivor)
                case ("one-of", first, second, *others):
                    bands = tuple(map(band, (first, second, *others)))
                    if len(set(bands)) != len(bands):
                        raise ValueError("repeated band")
                case _:
                    raise ValueError(f"unknown surviving record {show(survivor)}")
        case _:
            raise ValueError("a ruler must be supplied, retained or rebuilt")
    if q[0:1] == ("within",):
        if (more or len(q) != 2 or source != ("rebuild", "film") or family != "laps"
                or not isinstance(eps := parse_label(q[1]), Fraction) or eps < 0):
            raise ValueError("use one nonnegative rational tolerance on the native film")
    elif questions == (("extend",),):
        if family != "slips" or not isinstance(source, tuple):
            raise ValueError("extend requires a rebuilt slip ruler")
    elif questions != (("any",),):
        labels = set()
        for item in questions:
            match item:
                case ("below", label) if parse_label(label) not in labels:
                    labels.add(parse_label(label))
                case _:
                    raise ValueError("promise distinct below questions or one (any)")
    return Request(mode, op, questions, weights)


def action_request(form, family, record, weights):
    op = form[1] if isinstance(form, tuple) and len(form) >= 2 else None
    if family == "laps" or (isinstance(op, tuple) and op[:1] == ("ruler",)):
        return ruler(form, family, weights)
    if family == "walk" or (family == "slips" and isinstance(op, tuple) and op[:1] == ("precision",)):
        return precision(form, weights)
    if family == "slips" or (isinstance(op, tuple) and op[:1] == ("carry",)):
        return carry(form, family, record, weights)
    return request(form, weights)


def parse(text):
    result = []
    for form in forms(text):
        match form:
            case ("study", str(name), ("admit", family, record, *conditions), ("weigh", weights),
                  ("apparatus", device), action, *rest):
                if family == "walk":
                    if (device != "exact" or weights != "any" or not conditions
                            or len(set(conditions)) != len(conditions)):
                        raise ValueError("a walk needs distinct paths, any weights and exact arithmetic")
                    if record != "sqrt2" and (not isinstance(record, str)
                            or not re.fullmatch(r"-?[0-9]+(?:/[1-9][0-9]*)?", record)
                            or str(Fraction(record)) != record):
                        raise ValueError("start at sqrt2 or a reduced rational")
                    for path in conditions:
                        instructions(path)
                elif family == "laps":
                    if conditions or device != "exact" or not natural(record):
                        raise ValueError("expected one positive native grid size")
                elif family == "slips":
                    if device != "exact" or (record != "window" and not natural(record)):
                        raise ValueError("expected an exact slip study of positive length")
                    if conditions:
                        match conditions:
                            case [("net", str(x))] if re.fullmatch(r"0|-?[1-9][0-9]*", x):
                                pass
                            case _:
                                raise ValueError("supply one integer final displacement")
                elif family == "mounting":
                    if record not in ("gates", "seated"):
                        raise ValueError("a mounting needs gates or seated")
                elif family not in ("astra", "home", "fossil") or record not in (
                        "strain", "optical", "rows+bonds", "gates"):
                    raise ValueError(f"{name} has an unknown admission rule")
                if (weights, device) not in (("any", "exact"), ("thermal", "exact"),
                                             ("thermal", "recorded-census")):
                    raise ValueError(f"{name} has incompatible weights and apparatus")
                if device == "recorded-census" and (family, record) != ("astra", "rows+bonds"):
                    raise ValueError("the seed census requires (admit astra rows+bonds)")
                if family in ("astra", "home", "fossil", "mounting"):
                    for item in conditions:
                        if question(item)[0] != "at":
                            raise ValueError("admission conditions must be individual readings")
                requests = tuple(action_request(a, family, record, weights) for a in (action, *rest))
                if family == "slips" and conditions and any(r.operation[0] != "ruler" for r in requests):
                    raise ValueError("only ruler requests admit a conditioned slip record")
                if device == "recorded-census" and any(r.operation != ("mean",) for r in requests):
                    raise ValueError("a census cannot license independent continuations")
                if device == "exact" and any(r.operation == ("mean",) and r.mode == "require"
                                              for r in requests):
                    raise ValueError("an exact mean is a value. Use ask, or require agreement with recorded-census")
                result.append(Study(name, family, record, weights, device, requests, tuple(conditions)))
            case _:
                raise ValueError("expected a study with name, admission, weights, apparatus and query")
    return result
