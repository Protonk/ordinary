# ordinary · What may I forget?

A language for finite experiments. The public window keeps its own clock and one sequence of sizes. S-expressions are data. The interpreter accepts only the forms below and never evaluates host code from a study.

## Try it

Use Python 3.10 or later and Deno 2. No package installation or network access is needed for the experiments. From the ordinary root run

```sh
deno task parley
python3 -m parley --proof parley/examples/reunion.lisp
python3 -m parley parley/examples/refused.lisp
python3 -m parley parley/examples/thermal.lisp
python3 -m parley parley/examples/seeds.lisp
```

The third command should exit with status 1. The last one compares the four archived counts from the [earlier 32-bit census](https://github.com/Protonk/ordinary/blob/16b0fefa557801fbca9ea8d7aa7e3dd47d4e92eb/parley/strip.mjs). A malformed study or invalid certificate exits with status 2. Run the fast independent checks with `python3 -m unittest discover -s tests` and the formal checks with `deno task proofs`.

```sh
python3 -m parley --json > /tmp/reunion.json
python3 -m parley --verify /tmp/reunion.json
```

The reader reloads the original admitted histories and checks the proposed evidence without solving for a new formula or searching for a new detector. Supply the same study files on both commands. Changing the question, apparatus or record invalidates the receipt. The archived counts are inputs. The checker binds them to full paths and verifies the comparison.

Each claim carries a checked verdict of `met`, `unmet` or `value`. The study controls what to do about an unmet claim. Changing `ask` to `require` on a test changes its consequences and preserves its evidence. A value by itself has no pass criterion. Use `(ask (mean) ...)` for a thermal mean under `exact`. A requirement on the mean needs `recorded-census` to supply a comparison.

Receipts use a closed set of fields. The `slips-v1` fingerprint binds the ordered opportunities and hold polynomials. The `strip-v1` fingerprint binds every index to the ordered paths, predicates, uphill costs and census used in the experiment. It detects a changed input or enumeration order. It gives no assurance of authorship. Regenerate receipts made before the fingerprint and verdict were added.

The calculation trusts the material adapter and archived counts, the meanings of the questions and auxiliary readings, and the construction of the continuation tables shared by search and review. A successful check is conditional on the admission rule and the declared law. It cannot establish that a particular sample really met those conditions.

## [Can I give you back your ruler?](RULERS.md)

Run `deno task parley parley/examples/rulers.lisp`. Supply a reference,
retain a ruler made of departures or rebuild it from what survives.
Try [one more departure](examples/updating.lisp), [half a departure](examples/resolution.lisp)
or [a mark written before the damage](examples/damage.lisp).
The `laps-v1` fingerprint binds the grid and complete ordered cycles.
`slips-at-v1` adds the fixed endpoint to the signed opportunity record.

## [How many places may I forget?](PRECISION.md)

Run `deno task parley parley/examples/precision.lisp`. A reader with a
codebook can sometimes do better than one required to resume the arithmetic.
The experiment prices the extra bits at every tested width and checks when
guard alone is enough for nearest rounding. Try [the lost decade](examples/mantissa.lisp)
with just a mantissa and [two trips home](examples/routes.lisp) with
successive changes of radix. The `walk-v1` fingerprint binds the preparation,
ordered words and their exact positions.

## [Successive erasures](CARRY.md)

Run `deno task parley --proof parley/examples/carry.lisp`. A single `carry` request uses the record at each cut to produce the next one. Try the same square with one signed continuation and with their thermal sum. In `(admit slips window)` the five opportunities come from the first thousand seconds of the [showing](../studies/showing.md).

## [Histories for futures](FUTURES.md)

Run `deno task parley --proof parley/examples/futures.lisp`. Give the machine a point at which to forget, a memory budget and questions that may be selected later. A failed memory contract returns the exact trade between retained histories and promised answers. Each offered contract has its own code for the past. [Take an offer](FUTURES.md#take-an-offer) to try the writer and its reader.

The [million-return experiment](examples/million.lisp) prices one exceptional future without enumerating long words. The [band experiment](examples/band.lisp) keeps the paths fixed and changes the arithmetic. It reverses which class of pasts the machine offers to retain.

For a browser experiment run `deno task serve` and open [Histories for futures](http://127.0.0.1:8010/studies/parley.html). It tries every nonempty selection of the four histories and three questions. The test suite checks all 105 reader tables and compares the offers with the interpreter at zero, one and two bits.

## The missing fourth move

Run `deno task parley --proof parley/examples/fossil.lisp`.

`(admit fossil optical)` starts and ends at 90. Match the population
and count of equal orthogonal pairs through 90, 346, 2394, 2138, 2394,
346, 90. Every attempt changes a size. Three choices are independent
on the support. Either 8 or 10 grows, making room for 9 or 11 to grow.
The visitor shrinks. Now either visitor can grow to let the impression
disappear and then shrink. Each of the eight routes also matches
`rows+bonds`. Supplying `gates` names both visitors but leaves two
possibilities for the impression. On `optical` all eight have the same
drive at the lead and the same uphill cost, 30/12. `strain` alone is weaker.

The three questions concern sites 8 at move 1, 11 at move 3 and 8 at
move 5. At a cut the instrument gets the live sizes and subsequent
sizes. At move 3 the first visitor costs a bit. At move 6 all three
answers have to be supplied. These are fresh six-flip trials, distinct
from the photographs of the running window.

## What came home at move four?

Run `deno task parley --proof parley/examples/mounting.lisp`.

Start at 347 with the lead seated. For `(admit mounting gates)` match the
row counts, the three bond counts and all twelve gates on the path
347, 475, 411, 475, 347, 475, 347. Require the twelve sizes to return
to 347 at the end. Four paths fit. Each trip out of 347 can start by
growing either 5 or 7. All six moves are accepted flips.

`(admit mounting seated)` adds the observation that the [lead](../site/lead.js)
is exactly back in its seat at the end. It runs continuously from the
preparation, including through the return at move 4. Only the trip via 7
both times leaves a positive remainder. All four paths have the same
uphill cost under the strip's prescribed size law. Given the last observation
the thermal weight of a first visit via 7 falls from 1/2 to 1/3.

A cut supplies the twelve sizes. It gives no free reading of the lead.
Try `(design (keep 4) (at 1 (large 7)))` under `seated`. Parley refuses
the splice. Two pasts reach 347 and two futures depart. Just three of the
four combinations qualify. The existing table would invent a fourth.
Move the cut to 5 and specify which site grew. The two cases in
[the study](examples/mounting.lisp) need different numbers of bits.
A repeated `seated` admission imposes the terminal condition on every
block. Every such block really does return the lead to zero.

## A first study

```lisp
(study reunion
  (admit astra rows+bonds)
  (weigh any)
  (apparatus exact)
  (require (forget labels) (visits ordered))
  (ask     (forget labels) (ever ordered))
  (design  (latch)         (first ordered))
  (require (latch 9 10)    (first ordered)))
```

Change one word. Replace `ask` with `require` and the calculation fails with a witness. Change `rows+bonds` to `strain` and the last requirement fails too. Replace the fixed latch with `(latch odd 0 2 5 7 8 10)` and it passes on the weaker promise.

- **admit** fixes the specimens. All three Astra records require state 122 at both ends of six attempts. `strain` fixes the counts of large sites to 5, 6, 7, 6, 7, 6, 5. `optical` also fixes the combined number of equal horizontal and vertical pairs to 8, 7, 9, 7, 8, 7, 8. These are the two counts used for dilation and bend. Figure 1 also carries the lead, driven by sites 5 and 7. The eight admitted paths happen to agree on both sites throughout. Photographs can lose further information. `rows+bonds` fixes each row population and separate horizontal, vertical and down-right diagonal counts of equal pairs. All six attempts change the population. Every move is an accepted flip and no slip can occur.
- **weigh** specifies the measure. With `any`, the question must survive every finite population of these paths, allowing arbitrary nonnegative multiplicities. With `thermal`, conditional weights follow the specified proposal and acceptance law. They set the target expectation for a mean or the price of surrendering a class of pasts at a repeated cut.
- **apparatus** specifies how the computation is done. With `exact` the program uses integer or rational identities. With `recorded-census` it reads the [archived counts](material.py) of surviving records from the earlier replay apparatus. The retired `all-seeds` form is rejected. This is a second measure whose agreement with the target must be checked for each question.
- **forget labels** tests all rearrangements that preserve every per-attempt histogram of complete states. **latch** proposes a more limited record of one specimen. **mean** computes a thermal expectation and compares it with the census when requested.

The command `ask` reports an answer or a witness. The command `require` gives the run a nonzero exit status if an obligation fails. The command `design` looks for a smallest instrument and a checkable lower bound. There is no fallback to equal weights. Unsupported combinations are errors.

The six-reversal families are `astra` (122) and `home` (2426), each holding the endpoints fixed. In either family `gates` also requires the full gate mask, in addition to the row and bond readings. The reference paths are `astra[0]` and `trace([[true, true]])` in [the adapter](strip.mjs). Gate readings isolate one Astra path and leave all four home paths. Only the four-route Astra case admits the archived comparison.

The event can be `ordered`, `open` (at least one shear band) or `(large i)` for zero-based site i. On one history, `(at t event)` and `(ever event)` are indicators. `(visits event)` counts instants, including the preparation, and `(first event)` gives the attempt index or −1 for absence through attempt six. A mean of that last score includes the −1. These definitions say nothing about a macroscopic crystal or actual displacement.

### What survives forgetting?

A population x assigns one multiplicity to each complete history. Let A count the states seen at each time across the population. The columns of A are histories. The entries in column h are indicators that h visits a particular state at a particular time. The question q is any integer per-history score. Its total is qᵀx.

The compiler attempts to solve Aᵀc = q in rational arithmetic. If it succeeds, the checker verifies the formula on every column. The answer cᵀAx uses the retained record alone. Otherwise elimination returns an integral difference d with Ad = 0 and qᵀd ≠ 0. Its positive and negative parts are legal populations of equal size because the initial count is included. Their frames agree. Their answers disagree. Checking either result requires no elimination.

This decides the universal question over all populations, including populations of varying size. A particular observed record can still force an answer where the universal check failed. For an individual with linked observations, the corresponding test compares histories in the same observation class.

Any `at` or `visits` total is already a sum of instantaneous counters. These questions are controls. For Astra Dot's record the score counting ordered instants is exactly twice the count of state 634 at attempt 1 plus the count of 634 at attempt 5. For ever having ordered, the checker finds two specimens versus one, with identical anonymous snapshots. The thermal fraction 3/4 requires additional assumptions.

### A physical price for the missing information

For `(first ordered)` the proposed instrument is a fixed set of site taps and a single bit per specimen. The bit starts clear. A fixed Boolean function of the current tapped cells can set it. It stays set. Read it at every attempt, including the initial preparation. It must rise at the first visit to the study's order threshold. No clock or other memory is available unless named. The probes are ideal, passive and external to the material. Only the number of distinct tapped sites is minimized. The cost of providing timing, logic or storage is separate.

| Admitted record | Histories | No timing | Odd/even | Full clock |
|---|---:|---:|---:|---:|
| Row and bond counts | 4 | 2 | 1 | 1 |
| Optical inputs | 8 | 3 | 1 | 1 |
| Strain | 973 | 8 | 6 | 6 |

Run `deno task parley --proof parley/examples/optical.lisp` to compare the first two rows. The record selects the histories. The detector receives only the tapped sizes and any timing explicitly supplied.

With the diagonal counts fixed, the unclocked detector sets its bit on site 9 large and site 10 small. Site numbers are zero-based. A visit to 762 can keep the trigger true when instantaneous order has already lapsed. This is why the check is made on the first occurrence.

With just the optical inputs the same rule fires at 890 on the return 122, 378, 506, 378, 890, 378, 122. The strip never orders. Require site 8 small as well. To see why all three taps are necessary, compare a first arrival at 634 with 890, 122 and 1658 while the bit is still clear. Each comparison differs at just one site, respectively 8, 9 and 10. If supplied with odd/even timing, the detector can simply watch for site 9 large on an odd move.

Among the 973 returns, exactly 287 order. An unclocked detector reads the six sites 0, 2, 5, 7, 8, 10 of one checkerboard colour and two extra sites 9, 11. It fires when exactly one of the six and exactly one of the extra two are large. With the parity of the attempt, read only those six and fire when precisely one is large on an odd attempt. The independent tests verify both simplified formulas on every admitted path.

**A clock can replace two taps.** The staggered sum starts at −6 and changes by two per accepted flip. A first crossing of absolute value 8 must occur on an odd step. Every odd step in this record has exactly six large sites. Knowing the count on one checkerboard colour now fixes the count on the other. The same distinction is available from the parity of the population. The conclusions depend on this record. The signal `odd` must be supplied by the apparatus.

**A lower bound on the number of taps.** Compare states where the latch must fire with states where it must remain clear. Only pairs with the same auxiliary input matter. For every such pair, some tapped site must differ. This is also sufficient, since the remaining input patterns can be assigned a consistent truth table. The designer searches the 4,096 site sets. A compact lower certificate consists of pairs with disjoint sets of differences. Each forces a distinct tap. Use `--proof` to print the actual prefixes. If disjoint pairs fall short, the checker uses the full list of conflicts to defeat every design one tap smaller.

### Who weights the paths?

The four `rows+bonds` returns have the same uphill increments in twelfths of energy and the same proposal multiplicities. With independent draws and fixed positive probabilities for 7, 9 and 10 the common weight is (p₇ p₉ p₁₀)² exp(−39/18). Under that model the common factor cancels exactly. The interpreter checks the factorization before using equal conditional weights. The four additional `optical` returns have uphill totals 33, 39, 45 and 51. Counting how many order no longer gives the thermal fraction.

For arbitrary admitted records the specified thermal law gives each address weight 1/18. Every licensed six-step path has weight z^u / 18⁶, where z = exp(−1/18) and u is the sum of positive changes in 12 times the energy. We keep the numerator and denominator as integer polynomials. The abbreviated decimal display bounds z between successive alternating sums and rounds powers outwards. Under the strain promise, 287 of 973 paths ever order, but the conditional thermal fraction lies between 0.3923800468 and 0.3923800469. Inspect the coefficients with `--proof`.

The seed census in site order (9,9), (9,10), (10,9), (10,10) gives 12, 18, 24, 13. Only the third never orders. Subtracting the target weights from the measured ones gives (−19, 5, 29, −15)/268. The score for ever ordering is (1,1,0,1). Its change is −29/268. The archived signed replay in [the earlier build](https://github.com/Protonk/ordinary/tree/16b0fefa557801fbca9ea8d7aa7e3dd47d4e92eb) was a single history.

**What can agreement tell us here?** For every question in this language the two means agree exactly when the score is constant on the admitted histories. The successful check in [seeds.lisp](examples/seeds.lisp) is a control. No admitted history orders at attempt four.

Each instantaneous reading depends on at most one of the two forks. Conjoining readings can retain a singleton, one of four pairs, or all four histories. [The test](../tests/test_parley.py) closes under every such reading and checks all 140 scores on those nine nonempty sets. The restriction to this language matters. Keep just the first three histories and ask about order at five. One of three orders, with 18 of the 54 surviving seeds. No conjunction of the available readings admits exactly those three.

### A consequence for longer experiments

Concatenate k of the four six-step words. Write one bit for each early and each late fork, giving 2k bits. Each complete instantaneous configuration depends on at most one of those bits. Prepare one copy of every even-parity word, and separately one copy of every odd-parity word. Every joint histogram on fewer than 2k chosen instants agrees. Toggle an unobserved bit to exhibit the pairing. Yet exactly one specimen in the even population never orders and every specimen in the odd population orders.

A single persistent bit on each specimen answers the question for every k. The Lean proof verifies that the two-site detector reads correctly at every prefix of every finite concatenation. The parity argument above is a separate paper proof.

## What was checked

- [strip.mjs](strip.mjs) uses [ordinary's material](../site/material.js). The two admission rules for slips use its labelled edges. [check_carry.py](check_carry.py) checks the registrations and witnesses without solving for them.
- [arithmetic.py](arithmetic.py) searches for formulas, counterexamples and detectors. [receipts.py](receipts.py) binds a study to its evidence. [review.py](review.py) checks proposals. [report.py](report.py) renders the diagnostics. [agreement.py](agreement.py) builds a separate reader for one choice of offers.
- [test_parley.py](../tests/test_parley.py) independently joins forward and reversed half-paths, tests all 16 Boolean questions on the four histories and tries altered evidence.
- [Returns.lean](../site/studies/proofs/Returns.lean) proves completeness for both the four and the eight returns. In `Ordinary.Optical`, `twoTaps` and `threeTaps` characterize every sufficient set of sites. `everyReading` checks the three-site rule through arbitrary concatenations with reunion at each boundary. Run `deno task optical` for the [comparison with JavaScript](../experiments/optical.mjs). The interpreter, the 973-path enumeration and the seed census remain outside the proof.

## Arithmetic and its witnesses

[Doors, at the frozen revision](https://github.com/Protonk/doors/blob/c8588560dd27d386bf40c835b606559124243677/docs/CERTIFICATES.md) keeps numerical bounds fixed and varies which comparison counts as sufficient. Its [diagnostic experiment](https://github.com/Protonk/doors/blob/c8588560dd27d386bf40c835b606559124243677/docs/DIAGNOSTICS.md) distinguishes a flag left set from one cleared after each reading.

[Kahan and Coonen](https://www.arithmazium.org/classroom/lib/Kahan_Coonen_The_Near_Orthogonality_of_Syntax_Semantics_and_Dignostics.pdf) distinguish the language, the arithmetic it selects and the ways an execution reports what happened. Here a reviewer can inspect a failed pair of histories. The detector running on a specimen cannot read the reviewer's trace.
