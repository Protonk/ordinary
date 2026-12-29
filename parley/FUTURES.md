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

In `(keep 4 0)` the first integer is the attempt at which we surrender the past. The second gives the budget in bits. Both parties know the cut, the admission rule and the list of possible questions. The writer sees the entire past through the cut and must commit to one mark then. Later the reader gets the surviving state, that mark, the subsequent path and the question selected. The price excludes working space for preparing the mark, the public code book and subsequent observations.

| Past through 1658 | Follow with 634, 122 | Follow with 1146, 122 |
|---|---|---|
| 122, 634, 762, 634, 1658 | Yes | Yes |
| 122, 1146, 1274, 1146, 1658 | Yes | No |

The first ending supplies its own answer. The second needs a bit of the past. With no memory we can take both pasts if we undertake to answer only on the first ending. We can take both endings if we restrict the past, for example by promising `(admit astra rows+bonds (at 1 ordered))`. The [executable example](examples/futures.lisp) tests both contracts. A single positive guard on a future reading is written `(when (at t event) question)`. The guard must be strictly after the cut. An empty admission or a guard impossible on every admitted path is an error. A particular live state may have no applicable question. The report identifies such states.

**Which past did we give up?** Each row alone pays for both endings. On seeing 1146, 122, a reader given the first row's agreement must say yes. A reader given the second must say no. Both can do so with zero bits. Merely reporting “one of two pasts” leaves the reader unable to answer. The agreement must be public before the sitting. Picking the row after seeing which past occurred and reporting that choice would send the missing bit.

## A question can arrive after the material stops

```lisp
(ask (keep 6 1) (at 1 ordered) (at 5 ordered) (ever ordered))
```

At six the glass is home. All three questions remain possible. With one bit we can undertake one question on all four pasts. We can answer two on three pasts if one question asks about ever ordering. We can answer all three on two pasts. The two questions about individual times alone already separate all four histories.

The machine returns every undominated combination of a **nonempty set of future demands** and a **positive number of admitted pasts**. One demand is one physical continuation together with one listed question. Counting demands counts obligations, including logically redundant ones. Supersets count as better, so two different individual questions can both remain on the menu. The retained prefixes must be the same for every chosen demand. We give one choice of prefixes and tag assignment on ties. With `any` the guarantee covers every admitted past, while concessions maximize the count of distinct pasts. An actual population could be concentrated entirely on the ones we give up.

A concession never changes a failed verdict. `(design (keep 4) ...)` asks for the minimum bit count without concessions. `--proof` prints the prefixes in the order used by each offer. The value −1 in an offer code excludes that past. It is never a transmitted tag.

**Scope of one mark.** Each request gets a fresh writer with access to the entire past. At six, order at one and order at five each cost one bit separately. Within a single request they cost two. Separate requests at four and six also give no permission to run one after the other. The earlier one might already have discarded the information the later writer needs. A [carry request](CARRY.md) checks just this dependence. A latch has a different cost again. It must update at every step using just its taps and any named side reading.

## Take an offer

Choose the agreement before observing the specimen. The [writer and reader](agreement.py) can use an offer directly, including the three-past offers that no conjunction of instantaneous admission conditions can express. From the repository root try

```python
from pathlib import Path
from parley.agreement import agree
from parley.receipts import examine
from parley.syntax import parse

study = parse(Path("parley/examples/futures.lisp").read_text())[0]
_, record, _ = examine(study)
write, read = agree(study, record, 0, {1658: 0})
tag = write((122, 634, 762, 634, 1658))
print(read(1658, tag, (1146, 122), ("ever", "ordered")))  # 1
```

Here request zero is the first `keep`. The dictionary commits to offer zero at state 1658. Choose exactly one offer at each state where the budget falls short. Other states keep the original questions. Both parties share this particular checked receipt and selection. Offer numbers are local to a receipt. To use a saved one, load it with `read_receipts(text)` from `parley.receipts` and pass the corresponding study record. `agree` checks the record again before building the two functions.

The prefix includes the live state. The suffix starts strictly after it. The question is a parsed form from `study.requests[i].questions`, including any guard. For zero bits, the integer 0 names the single empty mark. Change the choice to `{1658: 1}` and the same reader call raises a domain error. That bargain admits both pasts and promises no answer on this ending.

An excluded past also raises a domain error at the writer. The reader cannot detect such a violation. Sending an error in place of the mark would add an observation to the experiment. These checks are for testing whether the inputs meet the agreement.

## Why this arithmetic is enough

Make a table per surviving state. The checker requires every prefix and suffix in the table to be freely joinable. Admission by instantaneous measurements has this property for the strip. A hidden generator need not. A seed census cannot be substituted into this calculation.

1. Give two rows the same tag only if they agree in every promised column. Otherwise the differing column defeats any decoder. Conversely, a tag for each distinct answer vector suffices by table lookup. With g distinct rows the price is ⌈log₂ g⌉ bits. Tags can be reused at different surviving states. Take the largest local price.
2. With b bits keep at most 2ᵇ classes of equal rows. The largest possible number of pasts is the sum of the largest 2ᵇ class sizes. Retain those classes and this bound is attained.
3. Start with one class. Each new demand splits classes by its answers. Different lists of demands often produce the same partition. For each reachable partition, take every demand constant within its classes. This includes the generating demands at no extra cost. Apply step 2, then discard dominated offers.
4. A receipt lists the refinements used to reach the partitions. The verifier checks the one-class root, each split and closure under adjoining every single demand. By induction no possible set was missed. It checks the upper bounds, the actual response vectors under the proposed tags and the absence of domination. The search can grow exponentially in the number of independently informative questions. This receipt also has a cost.

The full table and diagnostic traces are available to the reviewer. The reader gets just the agreed tag, live state and future. The distinction matters in [Doors](https://github.com/Protonk/doors/blob/c8588560dd27d386bf40c835b606559124243677/docs/FORMALIZATION.md#reading-the-evidence-results), where the observations needed to review a proposed answer may differ from those needed to recover a truthful one.

## A million returns, short by one

```sh
deno task parley --proof parley/examples/million.lisp
```

```lisp
(study one-exception
  (admit astra rows+bonds)
  (weigh any)
  (apparatus exact)
  (ask (keep (returns 500000 500000) 0) (ever ordered)))
```

This cut specifies whole returns before and after it. Each return must satisfy the admission rule, including reunion. These are six million **model attempts**. The program can answer the contract by examining just the six-attempt words. It cannot produce a realized six-million-attempt film from that calculation.

For this cut, use `agree` with the common state 122 and supply each side as an iterable of seven-state paths, including both endpoints of each return. The [million-return test](../tests/test_returns.py) exercises both bargains. Checking a supplied word reads it in full, even after a hit. Pricing the agreement needs no such word.

Each side has 4⁵⁰⁰⁰⁰⁰ possible words. Only one word on each side never orders. Write one mark on a past that has already ordered and combine that mark by OR with the result in the future. This solves the unrestricted problem. With no mark available, the exact alternatives are

* admit every past and surrender the promise on the one future that never orders, or
* promise every future and exclude the one past that never ordered.

Why must a whole row or column go when only one *pair* gives a negative answer? Admission and the future promise are separate. Erasing just the exceptional pair imposes a dependency between the two sides. Seeing the supposedly free continuation could now disclose something about the past.

The theorem [Ordinary.Astra.withoutTag](../site/studies/proofs/Returns.lean) gives the zero-bit criterion for arbitrary sets of pasts and futures of these words. The adjoining `silent` theorem identifies the unique clear word at every length. The Lean statements concern the actual four material words and the order predicate. The numerical search for the other records is separate.

For an arbitrary admitted return alphabet with r letters and b clear letters, there are r^n words and b^n clear words of positive length n. The summary only needs the two flags and their sizes. The zero-length path includes the common preparation. With a clear preparation and no returns after the cut there is no hit future to offer. One `ever` question is supported at a repeated cut.

Free concatenation is part of this experiment. Each return is checked against the same local admission rule, and the thermal experiment takes the product of its conditional measures. Checking the common endpoint alone cannot establish independence. Only 67 generator seeds survive the first Astra return. Already at four returns they could account for at most 67 of the 256 ideal words. The interpreter refuses to join a census this way.

## Which pasts should we keep?

```sh
deno task parley parley/examples/band.lisp
```

Keep every future. Allow no memory between two strain-compatible returns. Ask whether a shear band ever opened. That event records the availability of a slip, regardless of whether a slip occurred.

| Arithmetic | Opened in the first return | Stayed closed | Class retaining more |
|---|---:|---:|---|
| Number of legal paths | 495 | 478 | Opened |
| Conditional thermal mass | 0.4516221154… | 0.5483778845… | Stayed closed |

Changing `(weigh any)` to `(weigh thermal)` changes which concession the program proposes. The bit requirement is still universal over admitted paths. If one return stays clear with mass c, the past of length p stays clear with mass c^p. The solver compares that quantity with one half using outward integer bounds. On an exact tie it prints one choice and the checker accepts either.

The checker uses a second calculation. Bound the unnormalized hit and clear weights H and C with the [clock experiment's positive exponential series](../experiments/certificate.py). Compare (1 + H/C)^p with 2. Partial binomial sums give lower bounds. Once the ratio of successive terms is below one, the remaining ratios decrease and a geometric series gives an upper bound. When the rates cancel we can use the exact ratio directly. Inconclusive bounds stop the calculation. [Tests](../tests/test_returns.py) include a deliberately wrong choice from the solver.
