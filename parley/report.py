"""Diagnostics may expose witnesses to a reviewer. They never enter the instrument."""
from fractions import Fraction
from .arithmetic import wires
from .syntax import show


def mean_bounds(terms):
    """Outward integer arithmetic for a short display of the exact polynomial ratio."""
    # Two alternating partial sums enclose z. Round each power outwards.
    scale = 10**24
    z = term = Fraction(1)
    for k in range(1, 16):
        term *= Fraction(-1, 18*k)
        z += term
    lo, hi = int(scale*z), -(-scale*(z-term)//1)
    hi = int(hi)
    powers = [(scale, scale)]
    for _ in range(max(e for e,_,_ in terms)):
        x, y = powers[-1]
        powers.append((x*lo//scale, -(-y*hi//scale)))
    low = high = total_lo = total_hi = 0
    for e, n, d in terms:
        x, y = powers[e]
        low += n*(x if n >= 0 else y)
        high += n*(y if n >= 0 else x)
        total_lo += d*x
        total_hi += d*y
    return Fraction(low, total_hi if low >= 0 else total_lo), Fraction(high, total_lo if high >= 0 else total_hi)


def decimal(n):
    return f"{'-' if n < 0 else ''}{abs(n)//10**10}.{abs(n)%10**10:010d}"


def describe(data, req, result, verbose):
    kind = result["kind"]
    if kind == "formula":
        yield "Recover " + (" + ".join(f"{v} × count(t={t}, state={s})"
                                       for t,s,v in result["terms"]) or "0")
    elif kind == "exchange":
        values = data.scores(req.questions[0])
        yield "Two populations agree in every anonymous frame."
        for sign in (1, -1):
            group = [(i,n*sign) for i,n in result["difference"] if n*sign > 0]
            total = sum(values[i]*n for i,n in group)
            yield f"Total {total} from " + ", ".join(f"{n} × {show(data.paths[i])}" for i,n in group)
    elif kind == "collision":
        yield "Identical inputs while clear. Opposite responses required."
        for name,(i,t) in zip(("fire","wait"), result["pair"]):
            yield f"{name} on {show(data.paths[i][:t+1])}"
    elif kind == "latch":
        if req.mode == "design":
            n = result["plans"][0]["mask"].bit_count()
            yield f"Minimum {n} site{'s' if n != 1 else ''}."
        for plan in result["plans"]:
            taps = wires(plan["mask"])
            patterns = [(d, "".join(str((v >> i) & 1) for i in taps)) for d,v in plan["on"]]
            yield f"Read {show(taps)}. Set on {patterns}."
        if verbose:
            for (i,t),(j,u) in result["bound"]:
                p, q = data.paths[i][:t+1], data.paths[j][:u+1]
                yield f"One of {show(wires(p[-1]^q[-1]))} forced by {show(p)} and {show(q)}."
    elif kind == "mean":
        terms = result["terms"]
        ratios = {Fraction(n, d) for _,n,d in terms}
        if len(ratios) == 1:
            target = ratios.pop()
            yield f"Thermal mean {target}."
        else:
            def poly(j):
                return " + ".join(f"{r[j]}z^{r[0]}" for r in terms if r[j]) or "0"
            lo, hi = mean_bounds(terms)
            yield f"Thermal mean in [{decimal(lo*10**10//1)}, {decimal(-(-hi*10**10//1))}]."
            if verbose:
                yield f"Exact ({poly(1)}) / ({poly(2)}) with z = exp(−1/18)."
        if data.seeds:
            values = data.scores(req.questions[0])
            observed = Fraction(sum(v*n for v,n in zip(values, data.seeds)), sum(data.seeds))
            yield f"All seeds {observed}. Difference {observed-target}. Counts {data.seeds}."
            if verbose:
                yield f"Signed change {result['difference']} / {sum(data.seeds)*len(values)}."
    elif kind == "memory":
        from .futures import tables
        cut, bits = result["cut"], result["bits"]
        yield f"After attempt {cut} keep {bits} extra bit{'s' if bits != 1 else ''}."
        for table, block in zip(tables(data, req), result["blocks"]):
            if "offers" not in block and not verbose:
                continue
            count = len(table.past)
            yield f"State {table.state} · {count} pasts · {len(table.columns)} future demands"
            if verbose:
                for i, p in enumerate(table.past):
                    yield f"  {show(p)} saves {block['code'][i]}"
            for item in block.get("offers", []):
                columns = item["columns"]
                n = count - item["code"].count(-1)
                yield f"  • Keep {n}/{count} pasts for {len(columns)}/{len(table.columns)} demands."
                if verbose:
                    yield "    Tags (−1 excludes the past) " + show(tuple(item["code"]))
                if len(columns) <= 6 or verbose:
                    for col in columns:
                        suffix, q = table.futures[col]
                        yield f"    {show(suffix)} → {show(req.questions[q])}"
