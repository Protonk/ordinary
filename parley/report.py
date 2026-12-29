"""Diagnostics may expose witnesses to a reviewer. They never enter the instrument."""
from fractions import Fraction
from .arithmetic import mean_bounds, wires
from .syntax import show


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
            if len(set(values)) == 1:
                yield "The score is constant. Every weighting of these histories agrees."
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
    elif kind == "returns":
        p, f = result["past"], result["future"]
        r, b = result["letters"], len(result["silent"])
        def power(base, n):
            if not n:
                return "1"
            return str(base) if base < 2 or n == 1 else f"{base}^{n}"
        def count(flag, n):
            if flag == "all":
                return power(r,n)
            if not n:
                return str(int((flag == "hit") == bool(result["initial"])))
            if flag == "clear":
                return power(b,n)
            if b == r:
                return "0"
            if b == 0:
                return power(r,n)
            return f"({power(r,n)} − {power(b,n)})"
        yield f"{r} routes per return, {b} without a visit."
        units = "bit" if result["bits"] == 1 else "bits"
        yield f"{count('all',p)} pasts × {count('all',f)} futures. Minimum {result['bits']} {units}."
        if "thermal" in result:
            lo, hi = mean_bounds(result["thermal"])
            yield f"One return visits with thermal weight in [{decimal(lo*10**10//1)}, {decimal(-(-hi*10**10//1))}]."
            yield "Offers maximize retained thermal mass. Sizes below count routes."
        yield f"Pairs with no visit · {count('clear',p+f)}."
        for x,y in result.get("offers", []):
            yield f"  • {count(x,p)} pasts ({x}) × {count(y,f)} futures ({y})."
        if verbose and b <= 8:
            for i in result["silent"]:
                yield f"Clear return {show(data.paths[i])}"
