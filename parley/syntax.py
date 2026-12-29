"""A study is data. Read every form before starting even a single census."""
from dataclasses import dataclass
import re


@dataclass(frozen=True)
class Request:
    mode: str
    operation: tuple
    questions: tuple


@dataclass(frozen=True)
class Study:
    name: str
    family: str
    record: str
    weights: str
    apparatus: str
    requests: tuple[Request, ...]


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


def request(form, weights):
    match form:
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
    return Request(mode, op, (q,))


def parse(text):
    result = []
    for form in forms(text):
        match form:
            case ("study", str(name), ("admit", family, record), ("weigh", weights),
                  ("apparatus", device), action, *rest):
                if family not in ("astra", "home") or record not in ("strain", "rows+bonds", "gates"):
                    raise ValueError(f"{name} has an unknown admission rule")
                if (weights, device) not in (("any", "exact"), ("thermal", "exact"),
                                             ("thermal", "all-seeds")):
                    raise ValueError(f"{name} has incompatible weights and apparatus")
                if device == "all-seeds" and (family, record) != ("astra", "rows+bonds"):
                    raise ValueError("the seed census requires (admit astra rows+bonds)")
                requests = tuple(request(a, weights) for a in [action, *rest])
                result.append(Study(name, family, record, weights, device, requests))
            case _:
                raise ValueError("expected a study with name, admission, weights, apparatus and query")
    return result
