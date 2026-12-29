# ordinary · Histories for futures

Run `deno task parley --proof parley/examples/futures.lisp`.

Two pasts arrive at the same state 1658. The old records might as well be in a sealed envelope. We have one chance to put a mark on it. How much will we need when we open the next question?

```lisp
(study meeting
  (admit astra rows+bonds)
  (weigh any)
  (apparatus exact)
  (ask     (keep 4 0) (ever ordered))
  (require (keep 4 0) (when (at 5 ordered) (ever ordered)))
  (require (keep 4 1) (ever ordered)))
```

In `(keep 4 0)` the first integer is the attempt at which we surrender the past. The second gives the budget in bits. The surviving state is free. We know the cut, the admission rule and, as it happens, the entire subsequent path. We must prepare one mark before seeing the future or learning which listed question will be asked. The tag is the only extra information carried across this particular cut. The price excludes working space for preparing it, the public code book and subsequent observations.

| Past through 1658 | Follow with 634, 122 | Follow with 1146, 122 |
|---|---|---|
| 122, 634, 762, 634, 1658 | Yes | Yes |
| 122, 1146, 1274, 1146, 1658 | Yes | No |

The first ending supplies its own answer. The second needs a bit of the past. With no memory we can take both pasts if we undertake to answer only on the first ending. We can take both endings if we restrict the past, for example by promising `(admit astra rows+bonds (at 1 ordered))`. The [executable example](examples/futures.lisp) tests both contracts. A single positive guard on a future reading is written `(when (at t event) question)`. The guard must be strictly after the cut. An empty admission or an impossible guard is an error. A conditional answer makes no claim outside its guard.

## A question can arrive after the material stops

```lisp
(ask (keep 6 1) (at 1 ordered) (at 5 ordered) (ever ordered))
```

At six the glass is home. All three questions remain possible. With one bit we can undertake one question on all four pasts. We can answer two on three pasts if one question asks about ever ordering. We can answer all three on two pasts. The two questions about individual times alone already separate all four histories.

The machine returns every undominated combination of a **set of future demands** and a **number of admitted pasts**. One demand is one physical continuation together with one question. Supersets of demands count as better, so two different individual questions can both remain on the menu. The retained prefixes must be the same for every chosen demand. We give one choice of prefixes and tag assignment on ties. These are counts, with no claim that the more numerous routes are the more probable ones.

A concession never changes a failed verdict. Write the weaker experiment explicitly if that is the bargain you want. `(design (keep 4) ...)` asks for the minimum bit count without concessions. `--proof` prints the prefixes in the order used by each offer. The value −1 in an offer code excludes that past. It is never a transmitted tag.

## Why this arithmetic is enough

Make a table per surviving state. The checker requires every prefix and suffix in the table to be freely joinable. Admission by instantaneous measurements has this property for the strip. A hidden generator need not. A seed census cannot be substituted into this calculation.

1. Give two rows the same tag only if they agree in every promised column. Otherwise the differing column defeats any decoder. Conversely, a tag for each distinct answer vector suffices by table lookup. With g distinct rows the price is ⌈log₂ g⌉ bits. Tags can be reused at different surviving states. Take the largest local price.
2. With b bits keep at most 2ᵇ classes of equal rows. The largest possible number of pasts is the sum of the largest 2ᵇ class sizes. Retain those classes and this bound is attained.
3. Start with one class. Each new demand splits classes by its answers. Different lists of demands often produce the same partition. For each reachable partition, take every demand constant within its classes. This includes the generating demands at no extra cost. Apply step 2, then discard dominated offers.
4. A receipt lists the refinements used to reach the partitions. The verifier checks the one-class root, each split and closure under adjoining every single demand. By induction no possible set was missed. It checks the upper bounds, the actual response vectors under the proposed tags and the absence of domination. The search can grow exponentially in the number of independently informative questions. This receipt also has a cost.

The full table and diagnostic traces are available to the reviewer. The reader gets just the agreed tag, live state and future. The distinction matters in [Doors](https://github.com/Protonk/doors/blob/c8588560dd27d386bf40c835b606559124243677/docs/FORMALIZATION.md#reading-the-evidence-results), where the observations needed to review a proposed answer may differ from those needed to recover a truthful one.
