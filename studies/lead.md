# A little give

[Window](https://protonk.github.io/ordinary/window/) ·
[Held lead](https://protonk.github.io/ordinary/studies/held-lead.html) ·
[Photographs](https://protonk.github.io/ordinary/studies/lead.html) ·
[Proof](https://protonk.github.io/ordinary/proof/#lead) ·
[Parley](../parley/examples/mounting.lisp)

## What came back

A fresh model visitor saw only the [moving window at 8442db1](https://github.com/Protonk/ordinary/tree/8442db1b0445ec4557f736533ab1c1bfee3799a7/site).
We supplied consecutive stills made in Chromium by advancing the public
frame callback in six-second increments. The camera was 720 × 450, one
pixel per CSS pixel. Frames 000 through 086 cover 0 through 516 viewing
seconds. The visitor saw every fourth through 084, then 085 and 086, then
000–008 in order. Before any question about the material they reported

> My eye kept going back to the blue and white flash near the right edge of the sill, then to the red patch straddling the dark joint in the stone. The colored light seemed to swing back and forth, almost rolling over the lip of the sill. I used that joint and the front edge to follow it.
>
> After a while I also thought the red diamond with two little bubbles in it shifted sideways and changed shape a bit, then eased back. I was less sure about that. I was looking at its dark outline against the neighboring diamonds and the white stripe above it.

Take the uncertain observation. Could lighting and the dilation of the
whole pane account for the apparent shift? Measure the horizontal centre
of the excess red in the [usual fixed aperture](../site/studies/roses-read.js)
on the pane. Repeat with the [old mounting](https://github.com/Protonk/ordinary/tree/641c8e8c6927dbb63be65166b3065fa138b24dcd/site).
A common movement would leave the difference near zero.

| Viewing seconds | Window | Held | Difference |
| ---: | ---: | ---: | ---: |
| 0 | 398.14 | 405.56 | −7.42 |
| 48 | 401.20 | 405.88 | −4.68 |
| 84 | 405.87 | 405.87 | 0.00 |
| 480 | 400.16 | 406.21 | −6.05 |

Both Chromium and WebKit gave these readings in stone units to two
decimal places. At 84 seconds the lead first reaches its seat. The other
three exposures share the same sunlight. Dilation and lighting alone
miss the movement. This tests the shift. The measurement says little
about the observer's perception of shape or motion between frames.

## The two passages

We looked through the existing opening for an interval with a repeated
sun, dilation and bend. We selected 380–388 and 428–436 seconds after
looking. The visitor didn't choose the times. The sizes stay at 2151
from step 56 to 57 and at 2247 from 62 to 63. Both have six large sites,
ten equal orthogonal pairs, row counts (3,2,1), six equal diagonals
and energy 174/12. In the first, 5 alone of the two neighbours is large.
In the second, 7 alone is large. Even a perfect reading of the earlier
optical inputs misses this distinction.

At the public cadence there are 257 exposures including the endpoints.
On the same 720 × 450 camera we compared complete RGB buffers at matching
phases, then read the centre on the sill relative to the nominal joint
at 425. The centre is a brightness statistic. The joint itself is worn.

| Renderer | 380 s | 428 s | Pairs differing | Opposite sides | Pairs differing with lead held |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium | +2.04 | −1.35 | 257 | 32 | 0 |
| WebKit | +2.03 | −1.36 | 257 | 32 | 0 |

The distance between two neighbouring red patches changes by up to 4.15
stone units across the pairs. So even identical bending of the beam is
insufficient to restore the [old ruler](../site/studies/roses.html).
Try **Measure the whole passage** in the photographs. The comparisons
are within one shader variant each. At zero bow WebKit could still
differ by one pixel between the two compiled variants at 384 seconds.
These are measurements on two renderers, with no claim of exact
agreement across devices. A normal sitting may miss frames.

## Room for a neighbour

Let $b_i$ be the size bit and $s_i=2b_i-1$ the local rest strain.
Keep the strip's bonds and $\sum_i(e-s_i)^2/4$. Give the mounting
of 6 a turn $\theta$ in one chosen direction. Take $q=1-\cos\theta$
of the space at 5 and give it to 7. Their strains become $e-q$ and
$e+q$. The best common $e$ is unchanged. The two cross terms in $e$
cancel, leaving $q^2/2+(b_5-b_7)q$. Charge $cq$ for the mounting itself.
Write $d=b_5-b_7$. The added energy is

$$V_s(q)=q^2/2+(c+d)q,\qquad q\ge0.$$

At $d=-1$ the quadratic cost in the angle vanishes when $c=1$.
The first surviving term is $\theta^4/8$. An arbitrarily small
decrease in $c$ makes the straight position unstable in this direction.
Nothing singular happens to the mean strain. This cancellation is an
identity in the model, independent of arithmetic precision.

The [public experiment](../site/lead.js) takes $c=1/2$ and, after each
attempt, minimises $V_{s'}(x)+31(x-q)^2/2$ over $x\ge0$. The answer is

$$q'=\max(0,(31q-1/2-d')/32).$$

One of the three drives can lift the mounting. The other two can seat it.
Starting in $[0,1/2]$ keeps it there. A hold of the sizes still gives
the mounting an interval to settle. The rate, seat cost and initial
fit $q_0=1/2$ are choices. There is no gravity, impact, change of
illumination or timed release in the update. In particular the rule
takes a dissipative step in **room**. A law of motion in angle with
zero initial angular speed could behave differently at exactly zero.
Nothing here establishes that a microscopic inquiry hardens real glass.

The [showing](../site/showing.js) still pays the old price for its sizes.
We prescribe that history to the lead. The extra energy needed at a
size change is external work in this experiment. The relaxation releases
$V_{s'}(q)-V_{s'}(q')\ge31(q'-q)^2/2$. The lead is a dissipative
coordinate with no separate thermal agitation.

The visitor arrives 9½ attempts after preparation. Each further attempt
takes eight viewing seconds, the sun takes 48, and physical time is
uncalibrated. We draw the arm $15\sqrt{q(2-q)}$ to the left in pane
units. We ease the arm between endpoints so it comes smoothly to rest
even at zero. [The shader](../site/window.glsl) fixes the ends at
$|y|=18$ relative to the ruby and tapers horizontally from 18 to 46.
The inverse horizontal derivative is at least $1-15(1.5)/28>0$.
The direct view and the beam see the same aperture. The bending region
follows its central displacement. The gain and the local shape are a
drawing convention. The opening, stone, camera and sun stay where they
were. A tall portrait view can crop out the bubbles.

## What did the excursion do?

For the following trials prepare **347 with the lead seated**.
Reversing sizes at 7 and then 7 gives $0,1/64,0$. Insert the
accepted excursion of 6 while 7 is large.

| Grow first | Sizes after successive moves | Final $q$ |
| --- | --- | ---: |
| 7 | 475, 411, 475, 347 | $59519/2^{21}$ |
| 5 | 379, 315, 379, 347 | $0$ |

These are the only returns matching the first row's record of row
populations, horizontal, vertical and diagonal agreements and gates at
each step. Even signed checkerboard order agrees. Leaving 6 alone for
the same two intervals produces the same $q$ as its excursion. The
drive uses the difference at 5 and 7. An observer of the mounting alone
can mistake opportunity for activity.

For $0\le c\le1$, put $r=31/32$. A visit with $j$ favourable intervals
and one return to 347 leaves

$$\max(0,r-r^{j+1}-c(1-r^{j+1})).$$

The immediate return loses its memory at $c=31/63$. With 6's excursion
the boundary moves to $92287/125055$. The chosen half lies between them.
At either boundary, costs just $2^{-80}$ to either side round to the
same binary64 number. The [fraction calculation](../experiments/mounting.py)
keeps the distinction.

### A question we can ask only once

Follow the four moves with an immediate out-and-back by either 5 or 7.
The twelve sizes return twice. Of four equally weighted paths only
**7 then 7** finishes off the seat, at $56149183/2^{31}$. The last
excursion by 7, ineffectual from rest, distinguishes the two pasts.
An excursion by 5 erases their difference. A second identical inquiry
can therefore face a different specimen.

Require a seated finish. Two possible pasts and two futures meet at
347 at move four, but only three pairings qualify. Parley's ordinary
table of pasts and futures refuses the Cartesian product there.
[Move the cut](../parley/examples/mounting.lisp) to five and specify
which site grew. Given 7, we know the first visit was by 5. Given 5,
one bit of history is still needed. This is a constraint imposed by
the later reading. It was unavailable to a visitor at move four.

### What if the lead gets a say?

In a separate calculation charge each proposed flip at fixed $q$ before
relaxing. Its energy change is $\Delta E_{\rm strip}+q(d'-d)$. Use
the strip's gate and thermal rule with that cost. At 347, growing 7
costs $23/12-q$ and growing 5 costs $23/12+q$. Both are uphill.
Retain the relaxation heat separately. This split procedure makes no
claim to sample a joint equilibrium.

Let $a=59519/2^{21}$ and $T=3/2$. Over the six moves the summed uphill
costs are $71/12$ for either start via 5, $71/12+a$ for 7 then 5,
and $71/12-a$ for 7 then 7. Every step is a specified flip with a
common factor $1/18$. Among the seated finishes the share starting
via 7 changes from $1/3$ to $e^{-a/T}/(2+e^{-a/T})$, about 0.329142.
The charge changes the weights even though it changes no gate.

## A whole word in one position

Grow 7, let 6 shrink and grow three times, shrink 7, then choose 5 or 7
to grow and shrink. Each ten-move trip matches the other's full strip
record above. Every step is an accepted flip. The lead stays clear of
the seat after leaving it, even on the less favourable path from zero.
If the starting position is $n/(2D)$, the new denominator is $2D\,32^{10}$
and the numerator becomes

$$31^{10}n+C_iD,\quad C_5=33524016696639,\quad C_7=169863458540863.$$

Begin with $n=0,D=1$. Since $D$ stays 1 modulo 31 and the constants
differ by $31\cdot 2^{42}$, the two last choices are incompatible
modulo $31^2$ for the same $D$. Recover the last choice and undo the
affine step. At a known length $m$, an exact final position distinguishes
all $2^m$ words. This is a precision bill. The effect of the first
choice shrinks as $(31/512)r^{10(m-1)}$. At fixed finite resolution
arbitrarily long words cannot all be distinguished in a bounded range.

Try keeping just $\lfloor2^p q\rfloor$ at the cut. Choose differently
once, then always use the trip ending via 7. Read immediately after
the indicated move and after the same next accepted flip.

| $p$ | Move | Common sizes | Common reading | Next sizes | Two next readings |
| ---: | ---: | ---: | ---: | ---: | --- |
| 8 | 101 | 475 | 69 | 411 | 70, 71 |
| 53 | 1087 | 475 | 2897489270507097 | 347 | 2666205242448422, 2666205242448423 |

The positions get closer, even as the readings separate. These are
equal readings at a cut. An earlier reading could have distinguished
the two. In the first case a ninth place at the cut would also suffice.
The painter takes 53 **fractional** places before the square root.
The next update uses the full dyadic. Neither the square root nor the
graphics pipeline is assumed to preserve all those places. Exact
storage can grow by five bits per step until a return to zero permits
a fresh short representation.

For comparison, the [eight six-move returns from 122](https://protonk.github.io/ordinary/proof/#eight)
agree on both driving sites. Any common initial mounting gives the same
motion on all eight. The positions can change from one trip to the next
without revealing any choices.

## Reproduce

```sh
deno run experiments/lead.mjs
python3 experiments/mounting.py
deno task parley --proof parley/examples/mounting.lisp
deno task optical
```

[Returns.lean](../site/studies/proofs/Returns.lean) checks the common guides
for the old returns and the new integer cost comparison, gates, residuals,
word recovery and eight-place example. The [cross-check](../experiments/optical.mjs)
compares all states and enabled flips and the short endpoints. The
[JavaScript experiment](../experiments/lead.mjs) also checks 53 places.
The model is dimensionless. The arithmetic and strip proofs do not certify
the drawing, the viewer's inference or the material law of a real window.
