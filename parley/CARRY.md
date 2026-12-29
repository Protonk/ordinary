# What survives the next calculation?

[Run the study](examples/carry.lisp) · [Strip and window](../studies/showing.md) · [Tables and formulas](carry.py) · [Checker](check_carry.py)

```sh
deno task parley --proof parley/examples/carry.lisp
deno task parley --json parley/examples/carry.lisp > /tmp/carry.json
deno task parley --verify /tmp/carry.json parley/examples/carry.lisp
```

Begin at 122. Grow site 7. The middle row can now slide. Take two
signed slips and shrink 7 again. The record at each of the two slips
is to be the square of the displacement.

```lisp
(study first
  (admit slips 2) (weigh any) (apparatus exact)
  (ask     (carry) (square) (square))
  (require (carry) (net)    (square)))

(study second
  (admit slips 2) (weigh thermal) (apparatus exact)
  (require (carry) (square) (square)))
```

The first request fails. After one slip the square is one. A further
positive slip requires either four or zero from the same input. Keep
the signed position through the first slip and both steps work.

In the second study we ask for a mean. Continue each possible past with
both directions in their thermal proportions. The average of the two
new squares is the old square plus one. The sign can go before that
calculation. The two studies use the same four material histories.

## Where can the old record go?

The cuts, the instruction at each one, the law and the admitted family
are fixed. The previous mark and the input for the current interval must
suffice for the new mark. Erase both after writing. Earlier marks, path
indices and traces in a failed receipt cannot be read at the next cut.
A new request starts afresh. An unmet `ask` records evidence and permits
the study to proceed. An unmet `require` gives exit status 1.

* With `(admit slips n)` for positive integer n, register once per
  required slip between the two reversals at 7. Each continuation has
  two signs and no hold. The common reversal weights cancel.
* With `(admit slips window)`, use the five opportunities in the
  first 134 attempts of the recorded sizes. There is one open row at each.
  The three branches are the two signs on that row and a hold.
* In either case write `(carry)` followed by one record per opportunity.
  Each record lists distinct fields from `net`, `square` and `home`
  in the desired order. They give signed displacement, its square and
  the indicator of zero displacement at this cut. `(none)` erases all
  fields. The preparation has zero displacement. With `(weigh any)`,
  `ruler` adds the sorted positions immediately before all opportunities
  through this cut. [Try extending that ruler](RULERS.md#five-opportunities).
* With the six-reversal families `astra` and `home`, use `(weigh any)`
  and list the strictly increasing cuts in `(carry 1 4 6)` or a similar
  instruction. Give one ordinary question or `(none)` for each cut.
  Score the question on the prefix ending there. An instantaneous reading
  must already have occurred. The input segment includes its opening size
  state, then all new states up to and including the new cut. The opening
  state survives at the join. No other earlier state is supplied.

The last study in the example records whether order has occurred, erases
that answer at the fourth attempt, then asks again at six. The displayed
counterexample includes the two prefixes through 1658 and the **same**
two remaining moves. Each one-cut writer with access to the past could
write the answer. They cannot be composed across this erasure.

### One rule on each input

With `any`, a slip supplies its actual signed change, including zero
when a hold is allowed. In both kinds of study group the permitted trials
by the previous mark and the new segment. If any two new records differ
in a group, exhibit those trials and stop. Otherwise write the common
record in the update table. A table and only its indicated inputs can
now perform the calculation. For slips the current position during
construction ranges over all reachable integers, in steps of two for
required slips. Every such position has a legal prefix and every listed
next move is legal there.

To run a checked table on the two positive slips, from the repository root

```python
from pathlib import Path
from parley.carry import evaluate
from parley.receipts import examine
from parley.syntax import parse

study = parse(Path("parley/examples/carry.lisp").read_text())[0]
_, receipt, _ = examine(study)
reply = receipt["requests"][1]
assert reply["verdict"] == "met"
print(list(evaluate(reply["evidence"]["steps"], [(1,), (1,)])))
# [(1,), (4,)]
```

For the final study use successive segments such as
`[(122,634), (634,762,634,1658), (1658,1146,122)]`. The sources must
supply a legal joined path. The table cannot certify a discarded history.

### One rule on each population

With `thermal`, the record is a vector of **means**. At each cut require
the update to work for every population of reachable prefixes there,
including populations concentrated at one position. Only the outgoing
weights are prescribed. Otherwise a program could print a precomputed
answer for the one population it expected to see.

Put a leading 1 before the previous fields and call the resulting vector
at displacement x the row R(x). For each new field f solve for two
rational coefficient vectors A and B on the reachable positions.

```text
R(x) A = f(x − 1) + f(x + 1)
R(x) B = f(x)
```

Omit B for required slips. With H the weight of a hold in units of one
signed slip, the next mean comes from multiplying the retained row of
means by (A + H B)/(2 + H). Thus the entire update is linear on totals
when total mass is included. A pair of formulas is sufficient by addition
over the population. The checker tests the formulas on each point mass.
It requires no access to the solver.

When elimination fails it leaves an integer dependence among the rows.
The positive and negative parts are two populations with the same size
and retained sums. The checker verifies that the new totals actually
differ at the bath temperature, using outward bounds on the polynomial
difference before dividing by the common positive denominator. A formal
difference alone does not pass. Inconclusive bounds stop the calculation.
No choice of nonlinear function of the supplied means could distinguish
the two populations.

For the five opportunities, `execute` composes the verified formulas
using sparse polynomials in z. The verifier sees the full alternatives.
The execution carries only a denominator and the numerators for the
named fields. [The tests](../tests/test_carry.py) compare every coefficient
of the final square against an independent expansion of 243 paths.

A useful refusal occurs after the fourth opportunity. Eight specimens at
−4 and seven at −1 have the same total square as fifteen at −3. Only the
first population can send any weight home at the next opportunity.

## Three starting points

In landfall, [What Must Be Put Right](https://github.com/Protonk/landfall/blob/0ae637a90ae33828bc557e74b4085e2343cd1427/papers/what-must-be-put-right/WHAT-MUST-BE-PUT-RIGHT.md)
requires one common action across compatible histories.
[What a Return Remembers](https://github.com/Protonk/landfall/blob/0ae637a90ae33828bc557e74b4085e2343cd1427/papers/return-remembers/WHAT-A-RETURN-REMEMBERS.md)
rearms from the actual arrival. Moving that operation lets errors cancel.
[When to Tack](https://github.com/Protonk/landfall/blob/0ae637a90ae33828bc557e74b4085e2343cd1427/papers/when-to-tack/WHEN-TO-TACK.md)
moves the removal of the first hoop across a comparison. Here the order
of registration, addition and erasure is part of the experiment.
