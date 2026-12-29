"""Diagnostics may expose witnesses to a reviewer. They never enter the instrument."""
from fractions import Fraction
from .arithmetic import mean_bounds, wires
from .syntax import show


def describe_chain(data, req, steps, verbose):
    from .carry import stages, execute
    for (t, inputs), step in zip(stages(data, req), steps):
        if "pair" in step:
            rows = [inputs[i] for i in step["pair"]]
            yield f"At {t} the input {rows[0][0]} would have to give both {rows[0][1]} and {rows[1][1]}."
            for _, _, case in rows:
                yield f"Trial {case}"
            return
        if "difference" in step:
            yield f"At {t} two populations agree before the update and differ on field {step['field']}."
            for sign in (1, -1):
                yield " + ".join(f"{n*sign} at {x}" for x,n in step["difference"] if n*sign > 0)
            return
        if "table" in step:
            yield f"At {t} the table covers {len(step['table'])} distinct inputs."
            if verbose:
                for key, out in step["table"]:
                    yield f"  {key} → {out}"
        else:
            yield f"At {t} the means suffice."
            if verbose:
                for forms in step["forms"]:
                    yield f"  Signed sum {forms[0]}" + (f" · hold {forms[1]}" if len(forms) > 1 else "")
    if req.weights != "thermal":
        return

    # Enclose numerator and denominator separately because H contains
    # negative coefficients. Keep the exact polynomial until this point.
    def bounds(poly):
        return mean_bounds([(k,poly.get(k,0),int(k == 0)) for k in set(poly) | {0}])

    nums, total = execute(data, steps)
    lo, hi = bounds(total)
    if lo <= 0:
        raise ValueError("cannot certify normalization")
    for field, poly in zip(req.questions[-1], nums):
        ends = [a/b for a in bounds(poly) for b in (lo,hi)]
        if min(ends) == max(ends):
            yield f"Final {field} mean {ends[0]}."
        else:
            yield (f"Final {field} mean in [{decimal(min(ends)*10**10//1)}, "
                   f"{decimal(-(-max(ends)*10**10//1))}].")


def decimal(n):
    return f"{'-' if n < 0 else ''}{abs(n)//10**10}.{abs(n)%10**10:010d}"


def ranges(indices):
    """Compact an increasing sequence of indices without losing membership."""
    runs = []
    for i in indices:
        if runs and runs[-1][1] == i-1:
            runs[-1][1] = i
        else:
            runs.append([i,i])
    return ", ".join(str(a) if a == b else f"{a}–{b}" for a,b in runs)


def describe(data, req, result, verbose):
    kind = result["kind"]
    if kind == "ruler":
        yield from describe_ruler(data, req, result, verbose)
    elif kind == "precision":
        yield from describe_precision(data, req, result, verbose)
    elif kind == "carry":
        yield from describe_chain(data, req, result["steps"], verbose)
    elif kind == "formula":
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
            yield f"Archived census {observed}. Difference {observed-target}. Counts {data.seeds}."
            if len(set(values)) == 1:
                yield "The score is constant. Every weighting of these histories agrees."
            if verbose:
                yield f"Signed change {result['difference']} / {sum(data.seeds)*len(values)}."
    elif kind == "memory":
        from .futures import tables
        cut, bits = result["cut"], result["bits"]
        yield f"At attempt {cut} the full request needs {bits} extra bit{'s' if bits != 1 else ''}."
        local = tables(data, req)
        idle = [t.state for t in local if not t.columns]
        if idle:
            yield f"No question applies at {len(idle)} of {len(local)} states · {ranges(idle)}."
        if any("offers" in b for b in result["blocks"]):
            yield "Offers count distinct pasts. Choose one per listed state in advance."
        for table, block in zip(local, result["blocks"], strict=True):
            if "offers" not in block and not verbose:
                continue
            count = len(table.past)
            yield f"State {table.state} · {count} pasts · {len(table.columns)} future demands"
            if verbose or count <= 8:
                for i, p in enumerate(table.past):
                    mark = f" · full mark {block['code'][i]}" if verbose else ""
                    yield f"  Row {i} · {show(p + (table.state,))}{mark}"
            else:
                yield "  Rows in prefix order. Use --proof for the paths."
            for number, item in enumerate(block.get("offers", [])):
                columns = item["columns"]
                n = count - item["code"].count(-1)
                yield f"  Offer {number} · Keep {n}/{count} pasts for {len(columns)}/{len(table.columns)} demands."
                for tag in sorted(set(item["code"])):
                    rows = ranges(i for i, x in enumerate(item["code"]) if x == tag)
                    label = "Exclude" if tag == -1 else "No mark on" if req.operation[2] == "0" else f"Mark {tag} on"
                    yield f"    {label} rows {rows}"
                if len(columns) <= 6 or verbose:
                    for col in columns:
                        suffix, q = table.futures[col]
                        yield f"    {show(suffix)} → {show(req.questions[q])}"
                else:
                    yield f"    Demands {ranges(columns)}. Use --proof for the readings."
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
            if "offers" in result:
                yield "Offers maximize retained thermal mass. Sizes below count routes."
        elif "offers" in result:
            yield "Offers maximize the number of distinct pasts."
        yield f"Pairs with no visit · {count('clear',p+f)}."
        if result.get("tied"):
            yield "Hit and clear pasts tie for all futures. One choice is shown."
        for number, (x,y) in enumerate(result.get("offers", [])):
            yield f"  Offer {number} · {count(x,p)} pasts ({x}) × {count(y,f)} futures ({y})."
        if verbose and b <= 8:
            for i in result["silent"]:
                yield f"Clear return {show(data.paths[i])}"


def wire(word, fields, fmt):
    if fmt[0] == "mantissa":
        if len(word) == 1:
            return f"bin {word[0]}"
        from .radix import Number
        a, b, c, d = word
        return f"normalized magnitude {Number(Fraction(a,b), Fraction(c,d))}"
    n, d, *flags = word
    return " ".join([str(Fraction(n, d)), *(f"{k}={v}" for k,v in zip(fields, flags, strict=True))])


def describe_precision(data, req, result, verbose):
    from .precision import experiment, formats, resume, tables, transmit
    from .radix import FLAGS, advance, answer
    _, reader, spec = req.operation
    values, targets = experiment(data, req)
    count = f"{len(values)} position{'s' if len(values) != 1 else ''}"
    trials = result["trials"]
    sweep = len(trials) > 1
    fmts = list(formats(spec))
    if sweep or result["beyond"]:
        bins = spec[0] == "mantissa"
        if spec[0] == "via":
            axis = next(i for i, f in enumerate(spec[1:], 1) if len(f) == 4)
            widths = [int(f[axis][2]) for f in fmts]
        else:
            widths = [int(f[1 if bins else 2]) for f in fmts]
        works = [w for w,t in zip(widths, trials)
                 if (not t["wrong"] if reader == "resume" else t["bits"] <= int(reader[1]))]
        unit = "bin count" if bins else "precision"
        yield f"{count}. Successful {unit}s in the sweep · {ranges(works) or 'none'}."
        if result["beyond"]:
            start = 1 + max((w for w in widths if w not in works), default=widths[0]-1)
            yield f"Every {unit} from {start} onward works."
            if verbose and bins:
                yield f"  Nonzero normalized magnitudes have log gaps ≥ 1/{widths[-1]}."
                yield "  Increasing order · " + ", ".join(result["beyond"])
            elif verbose:
                for x, (a,b) in zip(values, result["beyond"]):
                    yield f"  {x} stays in [{a}, {b}] at every precision ≥ {widths[-1]}."
        if not verbose:
            if reader != "resume":
                for b in sorted({t["bits"] for t in trials}):
                    ws = ranges(w for w,t in zip(widths, trials) if t["bits"] == b)
                    yield f"  {b} extra bit{'s' if b != 1 else ''} at {ws}."
            return
    for fmt, trial in zip(fmts, trials):
        sent = trial["sent"]
        words = [transmit(x, fmt, sent) for x in values]
        if sweep:
            yield trial["format"]
        if verbose and fmt[0] == "via":
            for x in values:
                path = [x]
                for step in fmt[1:]:
                    path.append(advance(path[-1], (step,)))
                yield "  Route · " + " → ".join(map(str, path))
        if fmt[0] == "grs":
            yield "Tail fields sent · " + (", ".join(sent) or "none") + "."
            if "sticky" in (fmt[2:] or FLAGS) and "sticky" not in sent:
                yield "Reconstruct sticky as 1. Every input has a nonzero √2 coefficient."
                if reader == "resume":
                    yield "A tie is impossible. Guard alone decides nearest rounding."
        if reader == "resume":
            if trial["wrong"]:
                i, j = trial["wrong"]
                got = answer(resume(words[i], fmt), req.questions[j])
                yield (f"{values[i]} → {wire(words[i], sent, fmt)}. {show(req.questions[j])} "
                       f"gives {got} instead of {targets[i][j]}.")
            else:
                yield f"Arithmetic agrees on {count}."
            if verbose:
                for x, w, row in zip(values, words, targets):
                    got = tuple(answer(resume(w, fmt), q) for q in req.questions)
                    yield f"  {x} → {wire(w, sent, fmt)} → {show(got)}. Exact {show(row)}."
            continue
        n = trial["bits"]
        yield f"Minimum {n} extra bit{'s' if n != 1 else ''} for {count}."
        for table, block in zip(tables(words, targets), trial["blocks"], strict=True):
            if "offers" not in block and not verbose:
                continue
            yield f"  Read {wire(table.state, sent, fmt)}."
            for i, tag in zip(table.past, block["code"]):
                yield f"    {values[i]} needs {show(targets[i])} · full mark {tag}"
            for j, offer in enumerate(block.get("offers", [])):
                paid = ", ".join(f"{values[i]} → {tag}"
                                 for i, tag in zip(table.past, offer["code"]) if tag >= 0)
                promised = " ".join(show(req.questions[k]) for k in offer["columns"])
                yield f"    Offer {j} · {paid} for {promised}."


def describe_ruler(data, req, result, verbose):
    from .calibration import experiment
    from .precision import tables

    trial = experiment(data, req)
    cost = result["cost"]
    yield (f'Departures per history {cost["departures"]} · distinct rulers {cost["rulers"]} · '
           f'marks per ruler {trial.length}.')
    if "survivors" in cost:
        yield (f'Before damage {cost["fields"]} counts · {cost["payloads"]} possible records. '
               'Write one protected tag before the loss.')
        yield (f'Surviving index and count · possible pairs {cost["survivors"]} · '
               f'bits if indexed {cost["survivor_bits"]} · extra tag bits {result["bits"]}.')
    else:
        yield (f'Surviving integers {cost["fields"]} · possible records {cost["payloads"]} · '
           f'bits if indexed {cost["payload_bits"]} · extra tag bits {result["bits"]}.')
    if cost["reply_rows"]:
        yield (f'Public reply rows for the full agreement {cost["reply_rows"]} · '
               f'answer entries {cost["reply_entries"]}.')
    if req.operation[1] == ("rebuild", "key"):
        yield f'Replay {cost["replay_steps"]} steps from the key and sort.'
    if cost["query_comparisons"]:
        yield f'At most {cost["query_comparisons"]} key comparisons per later label.'
    if req.questions == (("extend",),):
        yield f'A further departure gives {trial.length+1} marks.'
    if req.questions[0][0] == "within":
        threshold = Fraction(1, 2*trial.length) if cost["rulers"] > 1 else 0
        yield f'Minimum uniform error without a tag {threshold}. Only readings are promised.'
    if req.questions[0][0] == "below":
        counts = sorted(set(trial.targets))
        if len(counts) <= 8:
            yield f'Counts out of {trial.length} ' + " · ".join(map(show, counts))
        else:
            yield f'{len(counts)} distinct answer vectors.'
    if "bound" in result:
        from .damage import rows
        bound = result["bound"]
        if "clique" in bound:
            yield f'{len(bound["clique"])} mutually conflicting records certify the price.'
        else:
            yield 'A checked tree rules out the lower tag width.'
        if verbose:
            for i, ((word, target), tag) in enumerate(zip(rows(trial), result["code"], strict=True)):
                yield f'Row {i} · bands {word}, tag {tag}, answer {target}'
        return
    for table, block in zip(tables(trial.words, trial.targets), result["blocks"], strict=True):
        for i, offer in enumerate(block.get("offers", [])):
            promised = [show(req.questions[j]) for j in offer["columns"]]
            yield (f'Offer {i} at {table.state} keeps {len(table.past)-offer["code"].count(-1)}'
                   f' of {len(table.past)} histories for {" ".join(promised)}.')
        if verbose:
            for i, tag in zip(table.past, block["code"], strict=True):
                yield f'{trial.paths[i]} → record {table.state}, tag {tag}, answer {trial.targets[i]}'
