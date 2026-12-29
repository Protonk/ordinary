# How many places may I forget?

Start at √2. Halve seven times. Add one twice. Either halve again or
subtract one. Put the result away. Some time later, subtract one from
the number you put away and tell me its first nonzero decimal digit.

| Before storage | Exact answer | Rounded to 7 binary places | To 8 | To 9 | To 10 |
|---|---:|---:|---:|---:|---:|
| 1 + √2/256 | 5 | 1 | 129/128 | 257/256 | 515/512 |
| 1 + √2/128 | 1 | 65/64 | 129/128 | 259/256 | 259/256 |

At seven places a reader who knows the two possibilities can tell which
answer to give. At eight, both stored numbers are 129/128. No reader of
that number alone can do it. At ten we can simply do the subtraction.

```sh
deno task parley parley/examples/precision.lisp
deno task parley parley/examples/mantissa.lisp
deno task parley --proof parley/examples/routes.lisp
```

The [ruler experiment](RULERS.md#half-a-departure) also lets the scale
depend on the history. Round the retained key or specify how much error
to allow in every later reading.

## Two promises

```lisp
(study one-away
  (admit walk sqrt2
    (half half half half half half half inc inc half)
    (half half half half half half half inc inc dec))
  (weigh any)
  (apparatus exact)
  (design (precision (decode 0) (nearest 2 1 12)) (digit dec))
  (design (precision resume     (nearest 2 1 12)) (digit dec))
  (ask    (precision (decode 0) (nearest 2 8)) (bin 200) (digit dec)))
```

* **Decode** permits a public answer table. The writer gets the exact
  position at the cut and sends its specified observation and a mark of
  at most the stated number of extra bits. The reader gets these and one
  of the promised questions. The writer has already gone.
* **Resume** requires executing the indicated arithmetic from the
  transmitted number. No tag or answer table is available. Every
  resulting answer must agree with the execution from the exact position.
  One wrong answer suffices to refuse this contract, even if the
  transmitted numbers are all different.

A position is the current number. Two pasts that reach the same number
give the writer identical input. Each request starts afresh. In a
single request the **same** mark must work for every question.

`ask` and `require` test a single format. `design` can vary one place count
over a closed interval. It succeeds if at least one trial works. The
report gives all successful widths. The receipt includes failures too.
Choose a width before the input arrives. Choosing it in response to the
input would be another way to send information.

At each transmitted observation group the positions by their vectors
of exact answers. If there are g distinct vectors we need ⌈log₂ g⌉
extra bits there. A common mark on two different vectors would force
contradictory answers to some question. Numbering the vectors attains
the bound. Take the largest local price. When short, the same
[offer calculation](FUTURES.md#why-this-arithmetic-is-enough) trades
positions for future questions independently at each observation.
It counts distinct positions, giving one maximizing choice on ties.

On the [window's five opportunities](examples/precision.lisp), 243 slip
histories reach eleven signed positions. At two significant binary places,
4 and 5 both give 4, and −4 and −5 both give −4. One tag bit buys the
digit and sign everywhere. With no tag, we can still keep all positions
if we promise only the sign at the two ambiguous readings.

## Where the failures stop

| Halvings before the additions | Zero extra bits, decode | Resume |
|---|---|---|
| 7 | 7 and every width ≥ 9 | Every width ≥ 10 |
| 10 | 10 and every width ≥ 12 | 15 and every width ≥ 17 |

With ten halvings the smaller difference is √2/2048, just under 0.0007.
At 15, 16 and 17 bits subtraction gives 11/16384, 23/32768 and
45/65536. Their digits are **6, 7, 6**. A first success can be a very
bad reason to stop testing.

A sweep of direct nearest conversions can also certify every greater
width. Bracket each input by two representable points on the last grid.
The endpoints belong to every finer grid of that radix. A nearest
result cannot leave the interval. For decoding, pairwise disjoint
intervals give an unambiguous reader. For resumption, each allowed
arithmetic step is nondecreasing. We check both endpoints in the same
answer interval for each question. For a digit that interval includes
the sign and decade. For a bin it includes the winding number. Sticky
has disconnected answer sets and gets no such shortcut.

Here the 18-bit intervals certify the rest. Width 17 passed on its own.
These tests are sufficient. Without a certificate the report stops at
the end of the sweep.

## Two bits given back

After a truncated binary prefix write G and R for the next two bits
of the magnitude and S for the OR of everything after them. Write L
for the last retained bit. Round to nearest with ties to even by
incrementing the magnitude just when

```text
G and (R or S or L)
```

Every position reached from √2 by doubling, halving, adding one or
subtracting one is 2ʲ√2 + q with q dyadic. No binary expansion terminates.
Thus S is always one. This supplies S at every finite cutoff, including
ones still to be chosen. For nearest rounding the expression reduces to G.
The writer of `(precision resume (grs 7))` reads the prefix and G.

Giving S the place value of an ordinary bit has a different effect.
It produces rounding to odd at p + 3 places. At seven places both
truncated prefixes are 1. The two tails GRS are 011 and 101. Read
positionally and subtract one to get 3/512 and 5/512. The second
answer would be 9. Nearest rounding to ten places gives 6/512 there,
with the correct digit 1.

**Does that pay for R too?** At six places the two positions have the
same prefix and G. R separates them. A decoder asked for the later
decimal digit has an excellent use for R. Try the last two requests
in `one-away`.

**Can S come back?** Admit √2 and the result of truncating √2 to seven
places. For five-place rounding both give prefix 11/8, G = 1, R = 0.
One is just above the midpoint and the other is exactly there. The
two answers are 23/16 and 11/8. Try `almost-the-same-preparation`.
An earlier rounding operation can invalidate the promise.

The [Lean file](../site/studies/proofs/Precision.lean) proves the
integer obstruction to a finite expansion for every such word,
the increment rule for a remainder in quarters of a last place,
and the two Boolean claims. The Python writer applies the shortcut
only when every admitted position has a nonzero √2 coefficient.
The checker also reads the full tail on the actual positions.

## The lost decade

The [walk](https://github.com/Protonk/benford/blob/d01812ad2e36d0c5cd6ec07fcdd8e171423e2f94/sim/_lib/walkers/bs1k.py)
suggests reading the fractional part of log₁₀|x| alone. Here the words
are listed and the four moves are exact. The sign and decade stay out
of the observation.

Equal exact mantissas imply x = ±10ᵏy after orienting the pair with
k ≥ 0. Compare coefficients of √2. They are positive powers of two
with possibly negative exponents. The sign must be positive. Clearing
denominators, k > 0 would put a factor of five in a power of two.
So k = 0 and x = y. The theorem `sameMantissa` checks this after
clearing denominators and squaring. A position can still have many
histories. Starting at 1 instead admits both 1 and 10.

In [the experiment](examples/mantissa.lisp) divide the unit interval into
m equal half-open bins. Compute the bin of x by taking the base-ten
exponent of |x|ᵐ modulo m. This uses integer comparisons, even at a
boundary. The two positions separate at **210 through 417** bins
and at **every count from 420 onward**. At 418 and 419 both are in bin 1.

To see why this ends, write u, v for two adjacent positive normalized magnitudes
in increasing order. If vᴺ ≥ 10 uᴺ the gap in log mantissa is at least
1/N. No bin at any m ≥ N can contain both. The producer checks the
powers at 421. The checker divides in ℚ(√2) first and checks (v/u)⁴²¹ ≥ 10.
The observation at 420 succeeds separately.

## Writing a study

Use `(weigh any) (apparatus exact)`. The reference executes every named
operation exactly, including any requested rounding. In
`(admit walk start (steps ...) ...)` give `sqrt2` or a reduced rational
and at least one distinct word. `()` stays at the preparation. With
`(admit slips n)` or `(admit slips window)` the position is the final
net displacement of the [slip experiment](CARRY.md).

Each step is `inc`, `dec`, `double`, `half` or a fixed conversion.
Use any number of these steps in a question, executed left to right
before the reading. For example, `(digit (nearest 2 8) dec)` rounds
first, subtracts one and takes the first nonzero decimal digit of the
magnitude. Other readings are `(value ...)`, `(sign ...)`, `(bin m ...)`
and `(sticky p ...)`. Zero has digit and sign zero and its own bin −1.

| Format | What crosses the cut |
|---|---|
| `(nearest b p)` | The nearest base-b number with p significant places including the leading digit. Ties choose the even multiple of the local spacing. |
| `(chop b p)` | Truncation toward zero. |
| `(odd 2 p)` | Truncation with the low bit set whenever the conversion is inexact. |
| `(via fmt fmt ...)` | The last result after two or more successive conversions from the three rows above. |
| `(grs p)` | A p-place binary truncation and the tail fields described above. A decoder can request a subset in order, for example `(grs 6 round)`. Resumption completes nearest-even before executing the question. |
| `(mantissa)` | An exact normalized magnitude in [1, 10), an equivalent coordinate for the fractional logarithm. Zero stays separate. Decode only. |
| `(mantissa m)` | Just the integer bin index. Decode only. |

For a sweep append an upper limit to the final count of a conversion
or a binned mantissa. A `via` route can vary one conversion. Each leg
consumes its immediate predecessor. The optional mark is written
at the original cut and can only be used by the final decoder.
[Two trips from 620](examples/routes.lisp) are a small example inspired
by David W. Matula's *A Formalization of Floating-Point Numeric Base
Conversion* (1970), Fig. 10. Both come home. Stop halfway and one reads
610 while the other reads 630. The proof display can show the route.
The reader gets no intermediate readings.

Precision prices significant digits. For ordinary conversions the
sign and unbounded exponent travel with the number. Count any sent
tail flags and the extra tag separately. The exact mantissa has no
finite precision price here. There is no charge for the public table,
preparing a mark, or checking the certificate. This is a comparison
of observations, with no estimate of total machine storage or runtime.

## Take an offer

```sh
deno task parley --json parley/examples/precision.lisp > /tmp/precision.json
deno task parley --verify /tmp/precision.json parley/examples/precision.lisp
```

The third request in `one-away` cannot afford both questions on both
positions. Choose offer 1 at 129/128 to keep both positions for the
bin question alone.

```python
from fractions import Fraction
from pathlib import Path
from parley.agreement import agree_precision
from parley.radix import Number
from parley.receipts import read_receipts
from parley.syntax import parse

study = parse(Path("parley/examples/precision.lisp").read_text())[0]
receipt = read_receipts(Path("/tmp/precision.json").read_text())[0]
write, read = agree_precision(study, receipt, 2, choices={(129, 128): 1})
for d in (256, 128):
    word, tag = write(Number(1, Fraction(1, d)))
    assert read(word, tag, ("bin", "200")) == 0
```

With request 3 omit `choices`. One extra bit then buys both answers.
For a sweep also select a zero-based `trial`. The writer takes an
integer or `Number(a, b)` representing a + b√2. Numeric observations
use a reduced numerator and denominator followed by sent flags.
Bin words contain one integer. Exact mantissa words contain the two
reduced coefficient pairs. An excluded input is a domain error.
Sending the error would enlarge the agreement.

[Search](precision.py) and [review](check_precision.py) share the
[exact arithmetic](radix.py) and the meaning of questions. Review checks
each mark table or arithmetic witness. It checks any claim beyond the
sweep from the supplied bounds. [Lattice tests](../tests/test_radix.py)
construct ties and near misses directly. [Agreement tests](../tests/test_precision.py)
exercise the readers and try changing the evidence. Lean covers the
stated algebraic claims. The interpreter and the interval arguments
remain separate proof obligations.
