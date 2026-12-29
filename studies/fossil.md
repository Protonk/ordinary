# The missing fourth move

[Run the three experiments](https://protonk.github.io/ordinary/studies/fossil.html) ·
[Window](https://protonk.github.io/ordinary/window/) ·
[Eight ways home](../parley/examples/fossil.lisp)

What would be left of a fossil if we could give back everything that had
gone away?

In the first experiment, giving back one neighbour gives the impression
permission to disappear. In the second, we put a price on losing that
permission. In the third, we have the photographs of a departure. We can
recover where the impression was made. The identity of the visitor is
already beyond the reach of the surviving material.

These experiments use the [window at 0421b2d](https://github.com/Protonk/ordinary/tree/0421b2deb32730aea0dc43961ab4c327163b11bc/site)
and the [existing source lock](sources.json). No change of temperature,
gravity, new hardening rule or extra material register is needed. The
brace below is a separate mechanical control. The widening experiment
keeps the height at three.

## What is quiet?

Keep the distinctions that made the experiment possible.

* A size can remain fixed and license a change at a neighbour.
* An unchanged set of outside sizes can still share a change in strain.
* A support can take a changing reaction with no displacement work.
* An instrument can retain a record after every size has returned. It
  can also discard a record that would have distinguished two visits.

A suggestion about Barad's *Meeting the Universe Halfway* prompted us
to vary the cut. In [Posthumanist Performativity](https://bpb-us-w2.wpmucdn.com/u.osu.edu/dist/7/101561/files/2023/07/Barad-2003.pdf#page=15)
Barad's term is *agential cut*. The part we can try here is quite
specific. Which material arrangements make it possible to assign a
change to the specimen, to its support, or to a measuring instrument?
We can actually replace an arrangement and see which predictions change.

[CERN's NA63](https://home.cern/science/experiments/na63/) suggests
two different comparisons. In the [two-foil experiment](https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.108.071802)
varying the separation moved a feature of the photon spectrum. Even the
gap between the foils mattered to the measurement of the formation
length. In the [aligned silicon experiment](https://arxiv.org/abs/1704.01080)
the account of repeated photon emission includes the recoil of the
positron. Here we vary what survives a gap and which part pays for
a change. The analogy ends at the experimental question. The strip has
no radiation or quantum dynamics.

## I. An impression

Number sites from zero along rows. Join the two ends of each row.
[The strip](https://protonk.github.io/ordinary/studies/strip.html)
has $m=3w$ preferred strains $s_i=\pm1$. A large site has bit 1.
Write $N$ for their count, $H$ for equal horizontal and vertical pairs,
$D$ for equal down-right pairs. On release,

$$
E=\min_e\left[H+D/4+\tfrac14\sum_i(e-s_i)^2\right]
 = H+D/4+N(m-N)/m,\qquad e=2N/m-1.
$$

An orthogonal large neighbour licenses a reversal in either direction.
For each enabled change the mass per attempt is
$\exp[-\max(0,\Delta E)/T]/M$, where $T=1.5$ and $M=m+6$.
The six signed slips use a full large row and each costs zero. All
remaining mass stays put. This is the [thermal law](../site/material.js)
on the sizes and slips. The [lead](lead.md) takes the sizes as given.
It charges nothing back to this law. A sweep means $M$ attempts.
The showing has separate arithmetic accounts. We never obtain an
extra history by naming a rejected proposal.

### Three steps from 90

Start with four large sites, 1, 3, 4 and 6. The lead is seated. The
bottom row reads left to right from 8 to 11.

| Change | State | Bottom | Gate at 11 | $12\Delta E$ |
| --- | ---: | :---: | --- | ---: |
| Prepare | 90 | 0000 | shut | |
| Grow 8 | 346 | 1000 | open | −12 |
| Grow 11 | 2394 | 1001 | open | −8 |
| Shrink 8 | 2138 | 0001 | shut | −10 |

Site 4 licenses 8. Site 8 is the sole license for 11. The cost of
shrinking 8 went from $+12/12$ to $-10/12$ when 11 grew. Across that
bond the equal-pair contribution changes the price by $-2$, and the
common strain returns $2/12$. No other term changes the difference.
The impression helps the visitor leave. In leaving, the visitor takes
away the impression's only immediate means of release.

This is minimal for an initially blocked site to grow once, lose access
and have every other size back. Someone must first grow beside it and a
neighbour must shrink afterwards. Holding the rest fixed permits all
three changes. If the pair cannot use exterior neighbours then initially
neither can move. Bring 4 inside the boundary, even held fixed, and
the path is available again. This test removes access across the cut,
leaving the energy formula alone.

There is no direct fourth move to 90. Grow 8, shrink 11, shrink 8.
The reverse costs $10,8,12$ twelfths. The forward and reverse
three-step routes have respective masses $18^{-3}$ and
$18^{-3}\exp(-30/18)$ from their respective preparations.
The return needs no other size changes, including on the way out.

### What crosses the boundary

Set a spring of stiffness $K$ at the original equilibrium $e_0$. Add
$K(e-e_0)^2/2$ before minimising. Put $r=2K/(m+2K)$ and $a=N-N_0$.
Completing the square gives

$$
e-e_0=\frac{2(1-r)a}{m},\qquad R=K(e-e_0)=ra,\qquad
E_r=E+\frac{ra^2}{m}.
$$

At $r=1$ use the limit, a length constraint with a signed reaction.
For a single accepted reversal at fixed restraint,

$$
\frac m2|\Delta e|+|\Delta R|=1.
$$

Both changes have the sign of the population change. Along any record
resolved at each attempt the sum of the two normalised total variations
therefore counts size reversals exactly, including the ones that came
home. It misses slips. Coarse exposures can miss opposite changes.
A varying spring or reference needs a different account. The identity
relies on common affine strain. It gives no lower bound on work in the
support and implies no motion of every constituent.

For the three forward moves the costs in twelfths become
$-12+r,-8+3r,-10-3r$. All remain downhill. The shortest write keeps
exactly its weight under this change of apparatus. The reverse uphill
bill becomes $(30-r)/12$. The public window uses $r=0$.

### Return by a deadline

Condition on the first growth of 8. Start at 346. Stop on the first
shrink of 8 by the deadline. A mark means 11 then large with its gate
shut. A direct mark additionally requires that 11 changed only once,
with 8 its sole large orthogonal neighbour on that change.

| Further attempts 16 | Returned $R$ | Mark $S$ | $S/R$ | Direct mark |
| --- | ---: | ---: | ---: | ---: |
| Free | .437465 | .114878 | 26.26% | .109600 |
| Keep quiet histories | .157098 | .046463 | 29.58% | .045545 |
| Hold other sizes fixed | .441497 | .171681 | 38.89% | .166911 |

All columns except the ratio use the same unit mass of starts.
Selection moves every off-pair reversal and slip to a discarded bin.
Holding transfers their mass to the stay at that state. The latter
retains the clock, the bath, the bonds, the large neighbours and the
free length. At two further attempts all three mark masses equal $1/324$.
The difference takes time to appear.

The [forward calculation](../site/studies/fossil.js) propagates a size,
a label for the visit and mass, absorbing on return. Unfinished, excluded,
never written, written then erased, still open, closed direct and other
closed form a partition. Survival below uses a separate label for
whether the gate ever opened. Labels never enter the rates.
[Integer enclosures](../site/studies/clock.js) use the degree 30 and 31
Taylor sums at one sixteenth of the exponent, then four squarings.
Round edge masses down in units of $2^{-100}$, subtract upper masses
when forming the stay, and round every transfer down. The shortfall
from unit mass bounds the error of every bin and union. It stays below
$10^{-20}$ at every displayed step. For a positive return mass and
shortfall $\epsilon$, enclose the ratio by
$[S/(R+\epsilon),(S+\epsilon)/R]$ using the lower masses.
Displayed percentages are rounded for reading.

## Two races

Does a quiet route account for an appreciable share of visits? Let
$w$ be a multiple of four. The visitor $i$ and mark $j$ occupy the first
and last columns of the bottom row. For the repeated preparation tile
90 across the strip. For the sparse preparation keep only the large
site above $i$. In each case start a write with $i$ already grown.
Start a separate release with $j$ large and $i$ home. The first shrink
of $j$ ends the release. Making all the sizes return would ask more.

| Width | Repeated write | Sparse write | Repeated release | Sparse release |
| ---: | ---: | ---: | ---: | ---: |
| 4 | .04775352 | .02510339 | .03508195 | .00899206 |
| 16 | .00584044 | .02503225 | .00276952 | .00943770 |
| 128 | .00011615 | .02521561 | .00004417 | .00958692 |
| 4096 | .000000118 | .02523326 | .000000043 | .00960447 |

Entries give the joint mass of success by one sweep and no outside
reversal or slip before the stop. The [table calculation](../site/studies/exterior.js)
uses floating point for a two-state recurrence. With the exterior
quiet we are waiting either with one site large or with both large.
A change outside the pair removes mass. Losing the visitor too early
fails a write. The [second calculation](../experiments/fossil.py)
rebuilds the bonds and propagates the full surviving states through
width 128. The limits below use inequalities independent of the plot.

### Success stays affordable

Use two stages of at most $M/2$ attempts each. Start stage two immediately
after the first required change. Until a stage succeeds or fails, suppose
the desired move has mass at least $a/M$ and all moves under watch
together have mass at most $L/M$, including that move. Other moves may
continue if these inequalities persist. Summing over the first watched
change gives a lower bound

$$
\frac aL[1-(1-L/M)^{M/2}]\ \ge\ \frac aL(1-e^{-L/2}).
$$

* For a free write watch $i,j$, the support above $i$ and the two
  neighbours of $j$ other than $i$. Require $j$ to grow, then $i$ to
  shrink. With these five sites protected until their turn, each cost
  is at most $-1+1/4+1=1/4$. The signed orthogonal change is at most
  $-1$, there is one diagonal and the elastic change is less than one.
  The two-stage probability exceeds .024 at every width.
* For a free release watch just $i,j$. Require $i$ to grow, then $j$ to
  shrink. The first cost is at most $4.25$ and the second at most $2.25$
  because a large neighbour is present. Using $L=2$ gives more than .0013.
* For either **quiet sparse** trial watch all real changes. At most three
  large sites can be present along these routes. They license at most
  twelve sites altogether and no full row. Take $L=12$ in both stages.
  The same cost bounds give more than .0049 for a write and .00009 for
  release, uniformly in width.

These are conservative lower bounds. Each uses the product of conditional
bounds, with no assumption that stages are independent.

### How much of the exterior has to change?

In the repeated strip place $B=w/4-1$ disjoint groups around bottom
columns $2,6,\ldots,w-6$. Use the centre, the sites on either side, the
site above it and the site above its left neighbour. The centre is small,
its horizontal neighbours small, the site above large and the diagonal
neighbour small. Until any member changes, growth at the centre has
cost at most $-1-1/4+1<0$. It has the full mass $1/M$ however busy
the rest. No group includes a required address in the races below.

A write needs $j$ to grow and then $i$ to shrink. A release needs
one of three neighbours to grow and then $j$ to shrink. With $b$
untouched groups, a specified address changes before the next new group
with probability at most $1/(b+1)$. At each attempt still in the race,
its mass is at most $1/M$ against at least $b/M$ for the groups. Sum
these conditional comparisons, including intervening changes elsewhere.

Let $G$ count distinct groups touched before success. For $1\le k\le B$,

$$
\Pr(\text{success},\ G<k)
\ \le\ \frac{c\,k(k+1)}{2(B-k+2)^2},\qquad
c=1\ \text{for a write},\quad c=3\ \text{for release}.
$$

Indeed the two required changes have a weakly increasing pair of group
counts in $0,\ldots,k-1$. At each specified count start the race when
that count is first reached, or immediately after the first required
change if the counts agree. Condition again after the first win. Sum
over the count pairs and possible first addresses. The bound holds
even without a deadline. At $k=1$ it bounds complete exterior quiet.
The prescribed two immediate changes have mass at least
$\exp(-6.5/T)/M^2$ and are quiet. Hence quiet success in one sweep
has order $w^{-2}$ in this preparation.

Divide by the positive one-sweep bounds above. Given success by one
sweep, the share touching fewer than $k=o(w)$ exterior sites tends
to zero. A distinct group requires at least one distinct site to
change. This is a statement about the measure of histories. It does
not make those remote events prerequisites for the local changes.

There is a useful extension to alignment. Suppose a growing family has
$P$ initially large sites away from the watched patch. Match each to its
right neighbour. Discard pairs meeting the finite patch. Greedily taking
a pair removes at most three candidates, including itself. In each retained
disjoint pair the right site has a large neighbour until first touch, with
mass at least $\alpha/M$, $\alpha=\exp(-5.5/T)$. The same races now use
$1/(1+\alpha b)$. Thus with a positive density of large sites a mere
rearrangement cannot remove the conclusion, provided the local preparation
of the visit stays intact. The sparse preparation changes the supply of
large sites. The distinction is testable without seeing a rejected attempt.

## II. Acquisition of obduracy

The public opening has the same visit with one interruption. Site 0 grows
between the writing and the departure. Start at 2395 immediately before
attempt 28. Compare taking the departure to 2139 with taking a positive
stay at 2395. Release both to the thermal law immediately afterwards.
These are two specified branches. Neither the support spring nor any
frozen sites figure in this comparison.

| Further attempts | Still large after departure | Still large after stay | Never reopened after departure |
| ---: | ---: | ---: | ---: |
| 1 | 1 | .968125 | .923063 |
| 16 | .830546 | .634930 | .283459 |
| 68 | .292835 | .222489 | .010883 |

The first shrink kills survival even if a later growth reinstates bit 11.
The first reopening kills continuous protection even if the gate later
closes. The [backward equations](../experiments/fossil.py) start with
the indicator that 11 is large, average against the next possible states
and set the value to zero at every state with 11 small. They agree with
the separate forward counts. At 16 attempts we have also calculated
each return column backwards from its terminal condition.

### A large mark has a uniform limit

Can the free strip acquire a large mark readily and relinquish it
arbitrarily reluctantly just by getting wider? Take the mean time
to the first shrink, measured in sweeps. For this tag the answer is no.

While the mark is large every one of its neighbours can grow if small.
The increase in the elastic energy is less than one in either direction.
Add the degree and a quarter of the number of incident diagonals.
This bounds a growth by $4.25$ on a rim or $5.5$ in the middle. Write
$u=\exp(-4.25/T)$, $v=\exp(-5.5/T)$. From a shut gate the next attempt
opens it with mass at least $A/M$. Use $A=2u+v$ on a rim, $2u+2v$
in the middle.

With the gate open at least one orthogonal agreement is lost if the tag
shrinks, lowering the worst cost by two. The shrink mass is at least
$B/M$ with $B=\exp(-2.25/T)$ on a rim or $\exp(-3.5/T)$ in the middle.
At most one move can close the gate on a surviving tag, the departure
of a unique large neighbour. This costs at most $1/M$ in probability.

Set $C=1/A$, $O=(1+C)/B$. Assign the live tag potential $O+C$ when
shut and $O$ when open. Give the erased tag zero forever. The conditional
expected decrease on each live attempt is at least $AC/M$ when shut,
$(BO-C)/M$ when open. Both equal $1/M$. Sum up to any finite cutoff
$n$. For first loss $\tau$, $\mathbb E[\min(n,\tau)]/M$ cannot exceed
the initial potential. Then let $n$ tend to infinity.

| Initially | Rim | Middle |
| --- | ---: | ---: |
| Open | 35.78 | 71.42 |
| Shut | 42.77 | 77.35 |

These are upper bounds rounded up, valid for every preparation and
$w\ge4$. This leaves room for long individual visits. It gives no
uniform claim about a collective pattern, a changed temperature,
a frozen neighbourhood or the deterministic showing.

### The price of an empty place

A newly small site has a large neighbour. Follow one such neighbour
chosen at the shrink. If it stays large we keep it. If it shrinks
there has to be a surviving large site one edge away. Follow that one.
To put every large site at distance at least $d$ from the original
shrink requires at least $d-1$ such transfers. This statement holds
at the first time we clear the region, even if we have refilled parts
of it on the way. It also prevents a finite nonempty active strip
from becoming entirely small.

Now start with a hole of that radius and stop at the first growth of
the centre. Trace that large site backwards through the intervening
moves. The facilitating neighbour survives a growth, so the same
argument applies in reverse and needs at least $d$ ordered growths.
On a width $2d$ rim, make sites $0,\ldots,d$ large and all others
small. Shrink 0, then 1 through $d-1$. Reverse these moves to fill.
Both counts are attained. The rest can be quiet along this route.

For either experiment with a fixed preparation, the mass of success
by $n$ further attempts is at most

$$
\min\left(1,\binom nk (4/M)^k\right),
\qquad k=d-1\ \text{for clearing},\quad k=d\ \text{for filling}.
$$

There are at most four choices of direction per transfer and
$\binom nk$ lists of times for the first $k$ transfers. For filling,
anchor the path at the centre and count backwards, then impose its
growth addresses in chronological order. Each required change has
conditional mass at most $1/M$. No time reversal of a probability
measure is needed.

For $d=16,w=32$ one sweep gives upper bounds .000279 and .000060.
For $w=2d$ and $n=\lfloor Md/16\rfloor$, use
$\binom nk\le(en/k)^k$. Both bounds go to zero exponentially in $d$.
We can prepare an absence that lasts for a growing time. If it comes
from a fresh shrink, its protection takes a growing time to arrange
as well. The choice to hand the experiment a cleared interior hid
this earlier part of the history.

## III. Which absence can we read?

The two preparations below differ. In the window we use the opening
as given. In the six-move experiment we fit the lead flat at 90 and
control the order of the accepted moves.

### A window which stays still at the right time

Start after attempt 9 at four viewing seconds, sizes 90 and
$q=12410675315836/2^{46}$ from the fitted lead. Take 22 exposures
at eight-second intervals through 172 seconds. At exposure $t=8i-68$
we see the endpoint of attempt $i$. One viewing second has no known
duration in physical glass.

| Attempt | Seconds | What happened on the showing | Possible sites of the growth at 100 s |
| ---: | ---: | --- | --- |
| 14 | 44 | 8 grew | still to come |
| 21 | 100 | 11 grew | 8, 9, 10, 11 |
| 22 | 108 | 0 grew | 8, 9, 10, 11 |
| 28 | 156 | 8 shrank | 9, 11 |
| 29 | 164 | 1 shrank | 9, 11 |
| 30 | 172 | 5 grew | 11 |

At 156 all eight surviving paths show the departure of the first
visitor and a large impression whose gate is shut. At 164 sixteen paths
qualify. At 172 four survive the moving lead and eight the held lead.
In every one of the eight, the last growth opens the gate **at the
empty alternative**. The occupied site stays protected. The routes
with the mark at 9 require 7 to grow, giving $q=1/64$ and lifting the
arm. With the mark at 11, 5 grows and the arm stays seated. The absence
of a movement tells the sites apart.

This is the first distinguishing exposure on this schedule. It says
nothing about the earliest possible reading during an eased transition.
In the showing, 10 grows at 220 seconds and reopens 11. The first loss
of 11 is at 700 seconds. A gate lost at 156, the evidence received at
172, the opportunity recovered at 220 and the mark lost at 700 are
four different events.

[The reader](../site/studies/imprint.js) gets the preparation,
illumination, camera, gain and exposure times. Enumerate all positive
successors, projecting multiple ways to keep the same sizes to a
single size history. Propagate the mounting exactly, comparing the
displayed arm. The ideal inputs are displayed strain, bend and arm.
The [photographic comparison](../site/studies/fossil-plate.js) instead
draws both variants in WebGL 2, 720 by 450. Use the red-excess centres
from the [existing apertures](../site/studies/roses-read.js). Admit
absolute differences of at most 1 along the pane, 0.2 in height and
1 along the sill, all in stone units. These are declared tolerances
for matching two renders. They are not a calibration of human vision.

WebKit and Chromium both returned the counts above. On both, the
illustrated alternative put the red centre 2.29 stone units away along
the pane at 172 seconds, to two places. Holding the lead gave 0.00.
On a different device the study reports the actual counts it obtains.
An empty aperture, lost WebGL context or over 5,000 surviving candidates
ends the test without an inference.

Every surviving path has a twin. Exchange 8 and 10 during the visit.
The sizes agree from 156 onwards. At reunion the exact lead agrees too.
No full row has permitted a slip on these paths since preparation.
Future material tests with the same conditions have identical laws,
including adaptive tests using only that surviving state and later
observations. An earlier log, the scheduling accounts and an instrument
with its own memory lie outside that claim.

### A reading that pays for its apparatus

Start again at 90. Choose $i,k$ independently from 8 and 10, and $j$
from 9 and 11. Grow $i$, grow $j$, shrink $i$, grow $k$, shrink $j$,
shrink $k$. Precisely these eight size histories return to 90 through
the reference $(N,H)$ observations. Each matches the entire row and
bond record and has energy in twelfths
$122,110,102,92,102,110,122$. Neither 5 nor 7 changes. Each path
has mass $\exp(-30/18)/18^6$. Even the gate record leaves two paths
when $i,k$ are fixed.

The [Parley study](../parley/examples/fossil.lisp) asks for all three
choices given current sizes and subsequent sizes. The extra memory
costs one bit at step three and three at step six. With the gate and
bond record the only unresolved question before consulting the surviving
specimen is $j$. Its extra cost rises from zero to one. Concatenating
$m$ of the six-step returns gives $8^m$ choices even with the same
optical inputs and energy record, $2^m$ if we also fix the gates.

At halfway we have 602 or 2138. Both candidate gates are shut. What
would it take to tell the two apart?

* **Open a gate.** Grow 7 in both. The total equal orthogonal counts
  become five and seven. The optical inputs separate. Site 11 now has
  the opportunity to change in both, and in one case it holds the mark.
* **Protect both.** Keeping both gates shut forces 5, 7, 8 and 10 small.
  For any common sequence of background sizes the sole large mark
  contributes the same population and the two candidate sites together
  contribute three equal orthogonal pairs. The lead sees two small
  guides. Thus the same sequence of accepted probes keeping both gates
  shut cannot distinguish these preparations in the light. This holds
  at every length. It makes no claim of equal waiting-time laws.
* **Read heat instead.** The only possible first protected changes
  are growth at 0 or 2, each with matching costs across the two
  preparations. Grow 0 and shrink 4. The second price is $17/12$ at
  602's descendant and $23/12$ at 2138's. One down-right diagonal
  reaches the mark at 9. Reverse both changes. Every size is back
  and neither gate ever opened. Two steps are minimal for this
  protected reading of successive total energy changes. Over all
  common protected flips the component has 63 paired vertices and
  272 directed edges, of which 64 have unequal charges.
* **Read during erasure.** Select the return through 8 in both cases.
  The total bill in twelfths is $10,8,12$ in either case. An instrument
  resolving the change at 11 on the middle step reports $8/12$ or
  zero if it charges a whole move to its changing site. That convention
  is an additional local instrument. Afterwards 90 has no answer.

Probes specify supported paths. We have no right to force a thermal
transition for free. Even an unsuccessful attempt to carry out such
a test may supply timing evidence. The exact optical equality is for
matched changes and exposure schedules.

## Reproduction and scope

```sh
deno task fossil
deno task parley --proof parley/examples/fossil.lisp
deno task check
deno task proofs
deno task serve
```

Open [the local instrument](http://127.0.0.1:8010/studies/fossil.html#read)
and develop the photographs. Back up one exposure. Return to 172
seconds and hold the lead. The study runs a separate search with a
second camera for the held control.

* [Returns.lean](../site/studies/proofs/Returns.lean), under
  `Ordinary.Fossil`, checks the six-step census and its admission rule,
  energy and records, the missing move and the two probe examples.
  `screenedFilm` assumes common backgrounds drawn from the indicated
  six free sites. `firstProbe` checks the protected first moves.
* [Cuts.lean](../site/studies/proofs/Cuts.lean) proves the transfer
  and distance lemmas given the surviving-neighbour law. It checks
  integer identities and inequalities for the drift and balance
  arguments. Deriving the rates, minimising the energy, taking
  expectations, the width arguments and the optical inference above
  remain separate mathematics and executable checks.
* [The finite comparison](../experiments/optical.mjs) matches the
  exported Lean records with JavaScript. [The experiment](../experiments/fossil.mjs)
  tests the cases above and the drift on every live tag on the small
  strip. [The backward calculation](../experiments/fossil.py)
  independently rebuilds the thermal law in decimal arithmetic.
  [The Parley test](../tests/test_fossil.py) checks the receipts.
