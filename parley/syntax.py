"""A study is data. Read every form before calculating."""
from dataclasses import dataclass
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
                    or any(x not in ("net", "square", "home") for x in m)):
                raise ValueError(f"unknown displacement record {show(m)}")
    else:
        times = [number(t, 6) for t in cuts]
        if (weights != "any" or len(marks) != len(times) or not times[0]
                or times != sorted(set(times))):
            raise ValueError("use increasing positive cuts and one record per cut with any weights")
        for m,t in zip(marks,times):
            if m != ("none",) and question(m)[0] == "at" and int(m[1]) > t:
                raise ValueError("cannot register a later reading")
    return Request(mode, op, marks, weights)


def parse(text):
    result = []
    for form in forms(text):
        match form:
            case ("study", str(name), ("admit", family, record, *conditions), ("weigh", weights),
                  ("apparatus", device), action, *rest):
                if family == "slips":
                    if conditions or device != "exact" or (record != "window" and not natural(record)):
                        raise ValueError("expected an exact slip study of positive length")
                elif family not in ("astra", "home") or record not in ("strain", "rows+bonds", "gates"):
                    raise ValueError(f"{name} has an unknown admission rule")
                if (weights, device) not in (("any", "exact"), ("thermal", "exact"),
                                             ("thermal", "recorded-census")):
                    raise ValueError(f"{name} has incompatible weights and apparatus")
                if device == "recorded-census" and (family, record) != ("astra", "rows+bonds"):
                    raise ValueError("the seed census requires (admit astra rows+bonds)")
                for item in conditions:
                    if question(item)[0] != "at":
                        raise ValueError("admission conditions must be individual readings")
                requests = tuple(
                    carry(a, family, record, weights)
                    if family == "slips" or (isinstance(a, tuple) and len(a) >= 2
                                            and isinstance(a[1], tuple) and a[1][:1] == ("carry",))
                    else request(a, weights) for a in (action, *rest))
                if device == "recorded-census" and any(r.operation != ("mean",) for r in requests):
                    raise ValueError("a census cannot license independent continuations")
                if device == "exact" and any(r.operation == ("mean",) and r.mode == "require"
                                              for r in requests):
                    raise ValueError("an exact mean is a value. Use ask, or require agreement with recorded-census")
                result.append(Study(name, family, record, weights, device, requests, tuple(conditions)))
            case _:
                raise ValueError("expected a study with name, admission, weights, apparatus and query")
    return result
