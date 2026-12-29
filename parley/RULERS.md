# Can I give you back your ruler?

Take the five opportunities for motion in the [window](../studies/showing.md).
Just before each one, leave a mark at the current displacement. Sort the
marks. Here is one possible ruler.

```text
−2   −1   −1    0    0
```

Ask for the fraction of marks strictly below any label you like. Now
suppose there is one more opportunity. Where do you put the next mark?

**Five places are possible.** Even if I give you the entire ruler, it
can cost three more bits to put one more mark on it.

```sh
deno task parley parley/examples/updating.lisp
deno task parley parley/examples/rulers.lisp
deno task parley parley/examples/resolution.lisp
deno task parley --proof parley/examples/damage.lisp
```

## What crosses the cut?

The [language](README.md) lets a writer examine an admitted history.
Decide the rules, including the reader's public tables, before choosing a
history. Send a record and an extra mark called a tag. Erase the history.
Now consult the reader. A second request starts again with the full history.

| Agreement | Which ruler? | What travels with this specimen? |
|---|---|---|
| `(ruler supplied)` | A fixed reference with one vote per grid point | Nothing |
| `(ruler retained)` | One vote per departure | Every sorted departure key, including repeats |
| `(ruler (rebuild film) b)` | One vote per departure | The common film and at most b extra bits |
| `(ruler (rebuild key) b)` | The same native lap | One actual departure key and at most b extra bits |

Use `ask` or `require` for a fixed agreement. With `design`, omit the budget
and minimize the number of extra bits. Every ruler request uses
`(weigh any)` and `(apparatus exact)`. It must work for each history in
the admission. The number of histories gives no thermal weight.

A request for `(below x)` promises one reading. List several to share
one tag. A request for `(any)` returns a ruler. The first label can arrive
after the original history has gone. A ruler with scale N and p integer
keys reads

$$
F(x)=\frac{1}{p}\#\{k:k/N<x\}.
$$

A tie contributes zero. Use signed integers, exact fractions or `sqrt2`.
The latter uses an integer square root. For another real label an external
comparator can supply $\lceil Nx\rceil$ to `read_cut`. The cost of finding
that cut depends on the representation of the label. Two equal-length
rulers agree everywhere exactly when the sorted lists agree. Subtract the
counts at adjacent integer cuts to recover every multiplicity.

## Five opportunities

At attempts 128, 130, 131, 133 and 134 the same twelve sizes persist
with one open row. The [adapter](strip.mjs) checks the available signs
and the residual hold against the strip. Start at displacement zero.
Record a departure before each of the five increments, including a hold.
A hold is a repeated occupation. The public showing resolves the sizes
and leaves these choices open.

| Same size film | Histories | Rulers | Extra bits for `(any)` with film alone |
|---|---:|---:|---:|
| `(admit slips window)` | 243 | 36 | 6 |
| `(admit slips window (net -2))` | 30 | 18 | 5 |

With the second admission, `(below 0)` alone costs two bits. The possible
counts are 1 through 4. Try the increments $(-1,-1,0,0,0)$ and
$(-1,0,0,0,-1)$. Both end at −2 with four marks below zero. Below −1
the counts are three and zero. A promise to answer one question may
discard the distinction that the next question needs.

The opening example comes from the first admission. Departures
$(0,0,-1,-1,-2)$ can end at −3, −2 or −1. Departures
$(0,-1,-2,-1,0)$ can end at −1, 0 or 1. The same sorted marks therefore
require five different insertions. Checking every group of equal marks
gives five as the maximum. A local index among possible endpoints attains
the three-bit bound.

```lisp
(study one-more
  (admit slips window) (weigh any) (apparatus exact)
  (require (ruler (rebuild marks) 0) (any))
  (design  (ruler (rebuild marks)) (extend))
  (design  (ruler (rebuild film))  (extend)))
```

`extend` asks for the updated ruler *if* there were another opportunity.
Its new key is the current displacement. The next increment has no part
in the answer. Sending only that updated ruler requires seven bits from
the film, since there are 79 possibilities. Preserving the old ruler and
the current position jointly would distinguish 130 pairs. Two different
old rulers can acquire the same sixth mark multiset.

In a [chain of erasures](examples/updating.lisp), register `(net ruler)`
at each opportunity. Insert the old net into the row and add the increment
to the net. The last net can go when only readings are needed. Erase it
after the first step and the second update already fails. The common
first mark is zero and even an identical second increment cannot tell
whether the second mark belongs at −1, 0 or 1. Keeping the position while
losing the row also fails. The checker verifies each table or a pair
requiring incompatible outputs from identical surviving inputs.

The slip reference supplied in advance has one mark at every integer
from $1-n$ through $n-1$ for n opportunities, irrespective of any
endpoint condition. `(admit slips n)` uses the earlier forced slips with
two signs. A final `(net x)` admission applies only to ruler requests.
`(rebuild net)` gives the final displacement to the reader as a field
that can vary from history to history.

## Four rulers agree at the square root of two

In landfall's [A Ruler Made of Footprints](https://github.com/Protonk/landfall/blob/0ae637a90ae33828bc557e74b4085e2343cd1427/papers/footprints/footprints.md),
Dido constructs a scale from a complete lap. Use grid keys
$N\le k<2N$. The next key is $\lfloor3k/2\rfloor$ if $3k<4N$ and
$\lfloor3k/4\rfloor$ otherwise. The second case wraps.

`(admit laps N)` takes every complete cycle once. Begin at its minimum,
keep each departure through the first return and leave off the closing
duplicate. The film records the rank within the lap and the wrap bit at
each departure. The final rank is again zero. Transients and the actual
minimum are absent. The supplied reference has all N grid points.

At N = 26 the two sorted laps are

```text
27 30 33 36 40 45 49
28 31 34 38 42 46 51
```

The ranks in time order are 0, 4, 1, 5, 2, 6, 3 in both. The wraps are
0, 1, 0, 1, 0, 1, 1. The supplied ruler reads 11/26 at √2. The departure
rulers read 4/7 and 3/7. One bit settles which.

Now use N = 152. All four films agree. Count departures strictly below
each label.

| Minimum | √2 | 154/152 | 157/152 | 160/152 |
|---:|---:|---:|---:|---:|
| 153 | 6 | 1 | 1 | 1 |
| 155 | 6 | 0 | 1 | 1 |
| 159 | 6 | 0 | 0 | 1 |
| 160 | 6 | 0 | 0 | 0 |

Divide by twelve. The first column costs zero bits. Each other column
costs one. All three together cost two, enough to answer every later
question. With one bit Parley offers all four histories for any one
of these three columns, three histories for any pair, or two histories
for all three. Choose the offer before the history.

Keeping the minimum costs one integer. It takes eight bits for an offset
in the entire 152-point grid or two bits for an index among the four
possible minima. On receiving the actual key, the reader takes eleven
steps and sorts. With `(rebuild (key (nearest 2 5)))` the normalized key
is rounded to five significant binary digits. Two different words
survive. At seven digits three survive. Both cases still need one extra
bit. `(rebuild (net (chop 2 3)))` performs the analogous experiment on a
signed displacement. These use the [precision arithmetic](PRECISION.md).
`(rebuild (readings x y))` gives the two exact counts instead.

## Why the laps interlace

Sort the union of the complete laps. Suppose it has n keys. The successor
is a permutation there. The two branches preserve order internally,
since ties would violate injectivity. All wrapping images precede the
nonwrapping images. Even if the two rounded ranges touch, two keys in the
union cannot have that same image. So the permutation on ranks is a
rotation by w, the number of wraps.

Write $m=\gcd(n,w)$ and $p=n/m$. The complete laps are the m residue
classes modulo m. Each has p departures. Starting at its least key,
each follows the same local rotation by $w/m$. The wrap boundary lies
between whole blocks of m consecutive ranks, so the wrap films agree too.

Number laps from zero in increasing order of minimum. At a label with
$j=am+r$ union keys strictly below it, lap i has count

$$
C_i(j)=a+\mathbf{1}_{i<r}.
$$

**A list of q fixed labels gives at most $\min(m,q+1)$ different answer
vectors.** Each column can change only once as i increases. Place cuts
after the first, second and subsequent minima to attain the bound. Extra
distinct rational labels can be put in gaps that already contain a cut.
This is a simultaneous list. Choosing the next threshold in response to
a reading is a different experiment.

**Any two different rulers disagree by exactly $1/p$ in supremum norm.**
The formula bounds the difference at every label. Cut just past the
earlier minimum to attain it. The amount of disagreement shrinks with
finer grids. For a return to k in p positive steps, peeling off the
integer divisions gives

$$
3^p k = Dk+R,\qquad 0\le R\le 3(4^p-3^p).
$$

Here D is a product of twos and fours. One more initial division by d
with remainder r changes R to $dR+3^p r$, where $r\le3$. This proves
the bound by induction. Since D is even and $3^p$ is odd, the positive
difference $3^p-D$ is at least one. Thus $N\le k\le R\le3\cdot4^p$.
Every fixed upper bound on p is eventually excluded. This argument
doesn't require the limiting logarithmic scale in landfall.

## Half a departure

Allow an absolute numerical error at **every** later label. For two or
more laps there is a sharp dividing line.

* Below $1/(2p)$ no two laps can share a tag on the common film. At a
  separating cut their intervals of acceptable answers are disjoint.
* At $1/(2p)$ the pointwise midpoint of the first and last rulers works
  for every lap. The count formula puts all the others between these
  extremes. Pool those two sorted lists and divide by $2p$ to implement
  the midpoint. No tag is needed.

At N = 152 the [experiment](examples/resolution.lisp) allows 1/25 and
then 1/24. The price goes from two bits to zero. The reader returns an
estimate with no update operation. The checker tests every change of
either step function using integer multiplicities. With only one lap the
exact answer already costs zero.

On grids 1 through 1,024, [independent pruning](../experiments/rulers.py)
finds 323 with more than one lap. It removes every vertex with no remaining
predecessor, checks the survivors against the enumerator, then checks the
rotation, films and counts at every possible grid cut. Whenever two laps
remain possible, a separating exact question still costs a bit. Whether
such grids occur arbitrarily far out is left open here.

## When is the mark written?

At N = 142, read counts in three half-open bands with endpoints
142, 145, 147 and 151, all in units of 1/142. The three laps have minima
144, 146 and 150. They give rows

```text
1 0 0
0 1 0
0 0 1
```

If the surviving column is fixed before writing, a single tag bit
separates its two zero rows. If one tag must serve whichever column
survives, **every pair** agrees on a zero in some column. Every pair
therefore needs distinct tags. The minimum is three names, or two bits.

```lisp
(study before-the-loss
  (admit laps 142) (weigh any) (apparatus exact)
  (design (ruler (rebuild (one-of (band 142/142 145/142)
                                  (band 145/142 147/142)
                                  (band 147/142 151/142)))) (any)))
```

The [full study](examples/damage.lisp) also fixes each band separately.
The writer sees the undamaged history. The reader gets the index of the
surviving band, its count and the same protected tag. The damage can be
chosen after seeing the tag. This experiment assumes the tag is intact.
It makes no claim about simultaneous loss of the tag.

For general bands, group equal pairs of original readings and required
answers. Join two such rows if they require different answers but some
choice of surviving band makes them indistinguishable. A correct assignment
of tags is exactly a proper colouring of this graph. Equal pairs may always
copy one representative's tag. [Search](damage.py) and
[review](check_rulers.py) use this fact. A clique or a checked tree
excludes the next smaller bit width. At each node of the tree, every
legal old colour and a representative unused colour must be covered.
An unmet `one-of` request has no menu of concessions.

## Take the reader away

From the repository root run this example with Python 3.10 or newer.
Here the loss occurs after the writer has returned.

```python
from pathlib import Path
from parley.agreement import agree_ruler
from parley.receipts import examine
from parley.syntax import parse

study, = parse(Path("parley/examples/damage.lisp").read_text())
data, receipt, ok = examine(study)
write, read = agree_ruler(study, receipt, 4)
bands, tag = write(data.paths[1])
surviving = bands.keep(2)
del write, data, bands, receipt
ruler = read(surviving, tag)
print(ruler.read("sqrt2"), ruler.read("147/142"))  # 1/2 1/12
```

For a single surviving record use `word, tag = write(path)` and
`read(word, tag)` directly. An underfunded ordinary request needs a
choice of offer per over-budget record, as in
`agree_ruler(study, receipt, index, choices={(): 0})` for the common film.
The [agreement tests](../tests/test_rulers.py) try every offer for the
three probes. A rejected input, a diagnostic, the order of receipt rows
and the identity of a Python object are unavailable as messages.

For a separate check of the evidence run

```sh
python3 -m parley --json parley/examples/rulers.lisp > /tmp/ordinary-rulers.json
python3 -m parley --verify /tmp/ordinary-rulers.json parley/examples/rulers.lisp
python3 -m experiments.rulers
deno task check
deno task proofs
```

### What the bill covers

* **Construction.** The reference implementation enumerates the support.
  A lap search visits N keys. The window has $3^5$ signed words and n
  forced slips have $2^n$. Forming a measured ruler consumes p departures
  and sorts p keys. A supplied reference consumes none. These counts
  describe the underlying construction. The compiled writer itself uses a
  public lookup indexed by admitted paths.
* **Retention.** The reported field count is literal. The indexed width
  is the ceiling of the base-two logarithm of the number of possible
  records, assuming an agreed catalogue. The tag is an additional
  fixed-width field. With a single surviving record its minimum width
  is determined by the largest number of distinct required answer vectors
  sharing one record. The common film is represented by the empty tuple.
  For `one-of` the surviving alphabet includes the index.
* **Recovery.** A retained row is checked for order. An actual key costs
  $p-1$ replay steps and a sort. Other rebuilt agreements use an immutable
  public lookup table. The report gives the number of reply rows and
  logical answer entries before concessions. A whole ruler uses p entries
  per row, a pooled curve uses $2p$, and a vector of q counts uses q.
  This excludes lookup keys, admission tables, metadata, temporary storage,
  packing and the cost of exact integer arithmetic.
* **Consultation.** A late query binary-searches the returned list. For L
  entries it uses at most $\lfloor\log_2 L\rfloor+1$ key comparisons
  after the cut is known. A preannounced answer has already been computed
  when the instrument is returned.
* **Certification.** Verification reloads the support, observations and
  targets and checks the supplied code, lower bound and any menu. It
  doesn't run the search. Partition closure, graph search and its
  refutation tree can be exponential. The reader needs none of this
  evidence when in use.

[Lean](../site/studies/proofs/Rulers.lean) proves the rotation and
interlacing for sorted invariant unions with an injective successor,
the prefix counts, sharp bound, growth of return times and the three-band
obstruction. It checks the integer witnesses and capture of every grid
key at 26, 142 and 152. The correspondence to the Python adapter and
the uniform approximation argument above are separate.
[Direct expansion](../tests/test_ruler_oracle.py) checks the small
examples independently. The receipt checker shares definitions of
admission and observations with the planner. All conclusions about the
strip concern the specified displacement and opportunity convention.
