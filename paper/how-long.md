# How long does nothing take?

## 1. Which red?

There are two little bubbles in one of the red diamonds. Look down
from that diamond to the joint in the sill. A piece of red lies across
the joint.

![The corner of the window and the stone sill](../site/lead-opening.jpg)

*Figure 1. [ordinary, a moving picture](https://protonk.github.io/ordinary/window/). The light takes forty-eight seconds to come round again.*

Luna asked whether it was the same red.^1^

I thought so. I was willing to bet on that at the beginning and
ninety-six seconds later. It seemed quite possible that in between
the red would go off down the sill and we would be looking at a
neighbour's light.

How would you settle it? Take the window out of the frame if you like.
You can have as many copies of it as you need.^2^

---

**1.** A fresh model reader saw a sequence of exposures before seeing
the question of this paper. Keep the [first account](company/luna-first.md).
It contains a second observation about the shoulder of the diamond.

**2.** We can afford this courtesy for about ten pages.^2a^

**2a.** A copy includes the position of the lead. A photograph of the
glass alone would be a rather expensive way of trying to specify it.
[What the mounting keeps](../studies/lead.md)

## 2. Less on the right

Luna covered the red of the diamond and took the photograph again.
In a narrow strip across the joint all the red above her cutoff went
away. Covering both neighbours left the reading unchanged. She did
this on 87 occasions. I could have taken the bet the whole way.^3^

She kept the fraction of the lost red lying to the right of the joint.
Compare the top left picture with the bottom right. On the way across
the square you may change the glass or the bow of the lead first.

![Early glass and early bow](../site/studies/joint/025.jpg) ![Late glass and early bow](../site/studies/joint/073-bow025.jpg)

![Early glass and late bow](../site/studies/joint/025-bow073.jpg) ![Late glass and late bow](../site/studies/joint/073.jpg)

*Glass at 150 and 438 seconds, left to right. Bow at those times,
top to bottom. The shares are 85.26% and 96.80% above, 71.31% and
84.60% below. Only the diagonal was seen at the window.*

On the way across the top the share on the right goes up. **The red
on the right goes down.** What happened on the left?^4^

---

**3.** In the recorded Chromium run, at six-second intervals. The cover
changes the source before filtering. The measure sums the positive
part of red minus the larger of green and blue minus 24, in display bytes.
[The wager and the aperture](../experiments/luna/design.md)

**4.** The left sum fell from 31,704 to 5,784. The right fell from 183,361
to 175,095. A share can return by cancellation. At 312 and 360 seconds
it returned with all twelve sizes unchanged throughout the passage.^4a^

**4a.** Of 430 equal-sun pairs, 25 returned within one percentage point.
Two had opposing steps of at least five points in both orders. This is
the stronger one. [Luna's checks](../experiments/luna/notes.md)

## 3. Two dark lamps

Give the glass twelve places, in three rows of four. Each place has
a large size and a small one. Start all three rows alike, large, large,
small, small. Join the ends of each row. A place may change size only
if a neighbour is large. Count neighbours across and along the rows.

Put the places on a checkerboard. Let $S$ be the number of large places
on black less the number on white. Every change adds or subtracts one.
Call the change a reversal, and count reversals in $K$. A whole large
row can also slip. A slip adds nothing to $K$.^5^

One lamp lights if $|S|>1$. Look at it after every attempt.

Count the pairs of neighbours that agree in size, each pair once.
There are twenty pairs. The other lamp lights if more than fifteen
agree. You can set the interval between visits to that lamp.

Take 2,048 attempts. Neither lamp lights when consulted. At the end
every size is home. I will give you one further piece of information.
If I had left the second lamp in its box, the mean number of reversals
among the returns passing the first test would have been about 313.

**Now I tell you I looked at both lamps every time.** Would you raise
your estimate or lower it? By how much?^6^

---

**5.** Allow the next place to change while its neighbour is away.
Let the neighbour return. The licence can be gone and the change
can still be there. [An impression](../studies/fossil.md)

**6.** Keep the same bath and preparation throughout. Reading these
lamps changes no transition. Each programme selects its own family
of histories. [Try the lamps](https://protonk.github.io/ordinary/studies/lamps.html)^6a^

**6a.** A viewing second, an attempt and a year in a real window are
three different things. Only the first two have an exchange rate here,
eight viewing seconds to one attempt. This calculation considers the
whole thermal law. Figure 1 displays one arithmetic history.

## 4. The price of a report

Keep both lamps in view. The answer more than doubles. Try visiting
a little less often and it goes up again.^7^

| First radius | Visit the second every | Mean $K$ | $\log_{10}$ mass |
|:--|--:|--:|--:|
| Off | Never | 671.02 | −5.28 |
| 2 | Never | 791.05 | −47.01 |
| 1 | Never | 313.10 | −97.60 |
| 1 | 256 attempts | 343.65 | −103.30 |
| 1 | 128 | 476.28 | −109.00 |
| 1 | 64 | 649.03 | −110.90 |
| 1 | 32 | 652.04 | −111.06 |
| 1 | 1 | 651.23 | −111.19 |

Here is the law for any width $w$ divisible by four. Write $m=3w$
and $M=m+6$. Each attempt gives one part in $M$ to each site and
one to each direction of slip in each row. For $N$ large sites,
$H$ agreeing neighbours and $D$ agreements along the diagonals down
and to the right, put
$$
E=H+D/4+N(m-N)/m.
$$
A licensed change gets the fraction $\exp(-(\Delta E)_+/T)$ of
its part. Here $v_+=\max(v,0)$ and $T=1.5$. The balance stays put.
Summing over slips leaves a reversible size chain.^8^

The last column prices the dark reports **and the return**. A
silence this thorough is an extraordinary demand to make of a busy
piece of glass. How much can that demand buy?

---

**7.** Carry mass $p$ and mass times count $q$. Across a size edge of
weight $u$ contribute $up$ and $u(q+p{\bf1}_{\rm change})$. Erase
failing entries at each visit. Divide $q$ by $p$ at the starting
board. [A second computation](../experiments/lamps.mjs) starts at
the required end and works backwards. The displayed values are rounded.

**8.** The licensing neighbour survives a flip. On each edge the forward
and reverse weights have ratio $\exp(-\Delta E/T)$. The last energy term
is the cost of sharing one relaxed dimension. [Material](../site/material.js)

## 5. How busy could it have been?

Here is a bound you can take to a different material. Start a finite
Markov chain at a specified state $x$. Let $S$ be any real reading
whose increment $a=S(y)-S(x)$ on one move has $|a|\le1$. Use $M$
attempts per unit time. At a departing state write
$$
p(x)=E_x a^2,\qquad b(x)=M E_x a,\qquad K=\sum_{i=1}^n a_i^2.
$$
Ask how sharply the drift can turn against a move. Charge a decrease
of drift on an upward move and an increase on a downward one.
Suppose throughout $|S(x)|\le r$ we have
$$
 E_x[((b(x)-b(y))a)_+]\le Lp(x).
$$
The test includes moves that would light the lamp.^9^

**The return bound.** Assume detailed balance. Let $A$ be any
positive-mass selection of paths returning to $x$ after $n=Mt$
attempts with $|S|\le r$ throughout. Take $R=\max(1,r)$ and
$I=-\log P_x(A)$, now in natural units. Then
$$
\boxed{E_x[K\mid A]\le 256R^2 I+8LR^2t.}
$$

We can require a second lamp, consult it irregularly or discard
paths for a reason discovered after the sitting. We pay for
everything we discard. No equilibrium preparation is needed.^10^

---

**9.** For the strip, $L=8+2/T$ works at every width. In the drift sum
charge two for the flipped site and one apiece for at most six incident
neighbours. Elsewhere the flip cost changes by $2/m$ and acceptance
is $1/T$-Lipschitz. This estimate is far too generous to recover the
numbers on page 4.

**10.** Sol gave a stronger [two-direction estimate](company/sol.md).
For specified different ends use the average of the forward price
and the price of the reversed selection started at the other end.^10a^

**10a.** A requirement of return can be expensive. Even for a reversible
walk the price of darkness given a free return can fail. See `5 of
Sol's account. Its extra label is a test of the quantifier over chains.

## 6. Read the book backwards

Put $h=8RL$ for $L>0$ and let $u(x)$ be $b(x)/h$ clipped to $[-1,1]$.
For one move form
$$
V=S(y)^2-S(x)^2+2Ru(x)a,\qquad W=R[(u(x)-u(y))a]_+,
\qquad Y=a^2/2-V+W.
$$
The price of clipping is small. Monotonicity gives $E_xW\le p/8$.
Since $|b|(1-|u|)\le h/4$, a dark starting state gives
$$
 E_xV=p+2(S(x)+Ru)b/M\ge p-Rh/(2M).
$$
Consequently $E_xY\le-3p/8+Rh/(2M)$. Also
$|Y|\le 6.5R|a|$, so $E_xY^2\le43R^2p$.^11^

Take $\theta=1/(128R^2)$. Use $e^z\le1+z+z^2$ for $|z|\le1$.
The two terms in $p$ together are nonpositive since $43/128<3/8$.
This leaves $E_x e^{\theta Y}\le e^{\theta Rh/(2M)}$.
Iterate, dropping paths on exit. The exponential of $\theta\sum Y$
on dark returns has integral at most $e^{Lt/32}$.

Read a return backwards. It has the same weight. On each edge
the average of the two $Y$ readings is
$$
a^2/2-R(u(x)-u(y))a+W\ge a^2/2 .
$$
Cauchy–Schwarz now gives
$E_x[{\bf1}_{\rm dark\ return}\exp(K/(256R^2))]\le e^{Lt/32}$.
Restrict to $A$, divide by its mass and apply Jensen. This proves
page 5. For $L=0$ take the limit from above.^12^

---

**11.** Our first bound on $V$ used a dark arrival one line too early.
Expand $a^2/2-V=-a^2/2-2(S(x)+Ru)a$ first. Its absolute value is at
most $4.5R|a|$, even on exit. Add $W\le2R|a|$. [Integer checks](../experiments/sol.py)

**12.** The selection itself need never be read backwards. Both
integrals in Cauchy–Schwarz range over *all* dark returns. In particular
the price pays for a choice to publish only the most surprising sitting.

## 7. Can the glass steer?

Sol asked me a question before showing me the proof.

Suppose **every** move costs a reversal. At every attempt the
reading goes up or down by one. The drift changes by at most ten.
We know the starting state, we require the whole state to come home
and we pay for the return. Can we drop detailed balance and still
get a bound of order $R^2(I+t)$?

I said no. I imagined a walk that remembers which wall it approached
and takes its time turning the other way. Here is the walk Sol built.^13^

For a large fixed integer $d$ and much larger multiple $h$ of $d$,
take $M=h^3/d$. A block lasts $\ell=2h^2$ attempts. At its start
point towards zero. Keep that direction for the whole block. At
position $j$ on the clock give the step drift of magnitude
$\min(j,\ell-j)$ in that direction. Divide by $M$ for the mean step.
The expected journey in the absence of walls has length $u=dh$.

Allow a corridor of radius $2u$. From within $5u/4$ of the centre,
staying within $u/4$ of the mean journey gets us safely through
the block and leaves the same promise for the next one. Failure
costs at most $\epsilon=2e^{-d^2/64}$ in probability. Take $h^5$
blocks and pay for an exact return in the last. Now $K=n$,
$R^2 t/n=4d^3/h$ and
$$
 R^2 I/n\le 4d^2\epsilon+4d^2(\log 4)/h^3.
$$
Make $d$ large, then $h$ large. Both ratios can be made as small as
we please. The clock too has come home.^14^

---

**13.** [The question](company/sol-first.md) and [my wager](company/sol-wager.md).
The full [construction](company/sol.md) adds distant walls for finiteness,
checks irreducibility and bounds the drift change by four. The maximum
inequality uses centered steps of range two. The final block costs at most
$\ell\log 4$ in log mass.

**14.** For unit steps with bounded drift change Sol obtains the forward
bound of order $R^2 I+R^3t$. The same family defeats any replacement
of $R^3$ by $o(R^3)$. At fixed $d$, $R^3/M=8d^4$.^14a^

**14a.** This clock steers the walk. It is a counterexample about
materials one might admit to a theorem. The strip has no such clock.

## 8. How many islands should we leave?

We can use the return bound to answer a question about the strip.
Make the middle row large, the other two small. Take $g$ whole
sweeps, $n=gM$ attempts, at fixed positive temperature. Return every
size to its starting value. Keep $|S|\le1$ all the way. This time
read the contact lamp only at the two ends.^15^

Count a column as occupied when any of its three sites is large.
Let $B_k$ require all this and a visit to at most $k$ occupied
columns. Taking $k=w$ dispenses with the visit.

**The price of clearing.** For $1\le k\le w$,
$$
 -\log P_x(B_k)\ \asymp_T\
 F_k=\min_{1\le s\le k}\{w\log(w/s)+gs\}.
$$
Here $s$ is integral. The constants can depend on the bath.
For one survivor the price is of order $w\log w+g$. Allow the
material to choose and the price is of order
$$
 w(1+\log\min(g,w))+g .
$$

In particular, as **both** width and duration grow, the fraction of
attempts that reverse a size tends to zero in conditional mean on
$B_w$. Divide the bound on page 5 by $gM$.

There is plenty of room in the same dark record for a reversal on
every attempt of an even sitting. Grow a site just above the middle
row and shrink it again. Repeat. So what made the mean go down?^16^

---

**15.** At the ends $H=3w$ out of $5w$ bonds. The red lamp of page 3
would be dark with its threshold set at three quarters. Here and on
the next two pages $x$ denotes the full middle row. The first table
used another preparation.

**16.** My [first attempt](company/clearing.md) counted how quickly the
strip could spread out again from one survivor. [Sol's examination](company/sol-review.md)
supplied both the minimization and the lower bound at every duration.^16a^

**16a.** The minimizing count prices a construction. The assertion
does not locate the most probable number of survivors to within a
constant factor.

## 9. Count the edges that are still there

At a visit to $z$ occupied columns put a pencil mark on each.
Mark every subsequent column that becomes occupied. **Leave the
marks when the sites shrink.** A first entry needs a horizontal
neighbour. Thus the number of edges between marked and unmarked
columns never increases. At most $6z$ sites can earn a new mark.^17^

Run this procedure simultaneously at thresholds
$z=\lfloor w/2^j\rfloor>0$, $j=1,2,\ldots$. Start or reset each
whenever the occupied count $N_i$ is at most its threshold. Credit
a first entry on step $i+1$ only for running procedures with
$N_i\ge z$. Write $W_i$ for total credits, $J_i$ for the reversal
indicator and $p_i$ for its conditional mean.

Put $a_*=e^{-5.5/T}$. Each occupied column supplies a distinct
licensed site, so $p_i\ge a_* N_i/M$. If we earn at least $j$
credits, one credited threshold is at most $N_i/2^{j-1}$. Sum
the bounds $6z/M$ downwards to get
$$
 P(W_i\ge j\mid\text{past})\le (24/a_*)2^{-j}p_i.
$$
For $\lambda=\log(3/2)$ and $c=\log(2(1+24/a_*))$, this gives
$$
 E\exp(\lambda V-cK)\le1,\qquad V=\sum_i(W_i+p_i).
$$
If the least occupation was $s$, every threshold at least $s$
had its last reset at exactly $z$. Thereafter it earned at least
$w-z$ marks. Also $\sum p_i\ge a_*gs$. Together these give
$V\ge c_T F_k$ on $B_k$.^18^

---

**17.** [frontier](../site/studies/proofs/Frontier.lean#L55) checks the
seam count in Lean under the two-seam update. An entry fills a gap
or extends a component. A spontaneous birth could increase the count.

**18.** Summing the geometric tail gives
$E[e^{\lambda W_i}J_i\mid\text{past}]\le(1+24/a_*)p_i$. Credits require
a reversal. Discounting it leaves at most $1-p_i/2$ before multiplying
by $e^{\lambda p_i}$.^18a^

**18a.** For $s\le w/2$ at least $\lfloor\log_2(w/s)\rfloor$
thresholds earn $w/2$ each. Otherwise $gs$ alone suffices.

## 10. What the islands cost

On $B_k$ take the geometric mean of the exponential on page 9
and the return exponential on page 6, with weights
$\alpha=1/(1+256c)$ and $1-\alpha$. The $K$ terms cancel.
Hölder gives
$$
 -\log P_x(B_k)\ge c'_T F_k-C_Tg.
$$
A uniform chance of lighting the first lamp in six sweeps also
gives a lower bound proportional to $g$. Combine the two bounds.^19^

For the other direction, take a minimizing $s$. If $s=1$, shrink
from one end of the middle row to one survivor, wait, and retrace.
Otherwise take the largest even $q\le\min(s,w/2)$. It is at least
$s/2$. Divide the row into $q$ intervals of odd lengths differing
by at most two. Put the longer ones first.

Keep the last site of each interval. Delete the rest in layers,
one from the left of each eligible interval. A neighbour to the
right always gives permission. The odd lengths make successive
intervals start on opposite colours. Alternate colours in each layer.
In the two final partial layers take the majority first when there
is one. Its colour changes between those layers. The lamp stays dark.

Permute each colour independently within each layer. This buys at
least $\exp((w-q)\log q-O(w))$ orders in each direction.^20^ Each
move has mass at least $a_*/M$. Holding the survivors costs at most
$12gq$ in log mass. Add the prices of both walks, deduct the
logarithms of their counts and obtain
$$
 2(w-q)\log(w/q)+O_T(w+gq)=O_T(F_k).
$$

---

**19.** With at least 40 occupied columns take three licensed reversals
of one sign. With fewer, on a wide strip grow into a gap of four
and erase two on one colour. [Uniform estimates and short widths](company/sol-review.md)
include the first sweep from $x$.

**20.** With lengths $2p+1,2p+3$ and $b$ longer intervals the count
is $((q/2)!)^{4p}(\lceil b/2\rceil!\lfloor b/2\rfloor!)^2$.^20a^

**20a.** Use $j!\ge(j/e)^j$ and $b\log(q/b)\le q/e$ for $b>0$.
[Check the orders](../experiments/islands.py). Both walks together
fit in one sweep.

## 11. The same glass at both ends

Here is a way to make the effect on page 4 macroscopic. Take the
middle-row preparation of page 8, $T=1.5$, and let $w$ grow through
multiples of four. Take $w$ sweeps and $r=\lfloor w^{1/4}\rfloor$.
Require every size home and the first lamp dark at **every** attempt.
Read the other lamp every $h$ sweeps, with $h$ dividing $w$, accepting
only $H\le5m/4$. Write $A_h$ for these requirements together.

* If $h/\sqrt w$ tends to zero, then given $A_h$ the fraction
  $K/n$ exceeds a fixed positive constant with probability tending
  to one.
* If $h/(\sqrt w\log w)$ tends to infinity, then given $A_h$
  the mean of $K/n$ tends to zero.

These statements have the same starting glass, clock and bath.
Neither lamp changes a rate. The change is in what we have insisted
on finding when we look.^22^

Take the second claim first. In every interval of $h$ sweeps run
the construction on page 10 and return to the original glass. This
asks more than the experiment requires. Its score stays within one,
so its price supplies the upper bound
$$
 -\log P_x(A_h)\le C(w/h)\{w(1+\log h)+h\}.
$$
Apply page 5 once to the entire return. Dividing by $n=wM$ gives
a bound of order $(\sqrt w/h)(1+\log h)+1/\sqrt w$ as required.^21^

---

**21.** Here and on the next page the least number of places we
know how to leave busy can depend on the spacing. Insisting on a
particular *history* of clearance would cost more. The experiment
requires a particular return only at the end.

**22.** There is room for a logarithm between the two conclusions.^22a^

**22a.** The calculation says nothing about a singularity at a
particular spacing. Is that logarithm the cost of our construction?

## 12. A licence to stay busy

For the first claim we need to know that even the all-times test
can be passed at price
$$
 I=-\log P_x(A_h)\le-\log P_x(A_{\rm every\ attempt})
        \le C(m+n/r^2).
$$
Sol's [construction](company/reservoir.md) buys a journey from the
prescribed start to a board that can sustain a long dark return.^23^

From any board passing the contact test the energy is at most $5m/3$.
A board with at most $m/200$ large sites costs at least
$(11/6-4.5/200)m$. By detailed balance the probability of a visit
to any such sparse board within the next $hM$ attempts is at most
$(1+hM)e^{-cm}$, where $c>0$.^24^

Under conditioning on $A_h$, let $U$ be the fraction of the $w/h$
intervals with such a visit. Charging relative entropy by intervals
gives
$$
 E[U\mid A_h]\le\frac{Ih/w+\log2}{cm-\log(1+hM)}.
$$
This tends to zero for $h=o(\sqrt w)$. Elsewhere the large sites
license at least $m/200$ distinct neighbours. Each has reversal
probability at least $a_*/M$. Spending half the attempts this way
and making fewer than $a_*n/2000$ reversals costs exponentially
small mass in $n$, by bounded martingale differences. Since $I=o(n)$,
it remains exceptional after conditioning. This proves the first claim.

---

**23.** Sol reserves pairs of sites where the start and the destination
agree. These supply a choice of corrections to the signed score.
The number of orders pays for getting out and getting back. This step
is essential. A high probability under equilibrium would say very
little about one prescribed starting board.

**24.** If $b(p)=-p\log p-(1-p)\log(1-p)$ then
$c=(1/6-4.5/200)/1.5-b(1/200)>0$. Sum transition probabilities
over times and at most $\exp(m b(1/200))$ boards.^24a^

**24a.** At each interval start the conditioned history passes the
contact check. Against the original law from that state, a binary event
of mass at most $e^{-d}$ given new mass $q$ costs at least $qd-\log2$.
Sum by the chain rule. The total available is $I$.


## 13. Where to look

Come back to the twelve sites of page 3. This time take just four
attempts, with both lamps dark at every attempt. Leave the end free.
Give me the population $N$, the signed count $S$ and the agreements
$H$ each time. I want to know whether any row ever came free to slide.

Here are four histories giving the same readings. Number sites from
zero, left to right along the top row first. Every entry in a word
changes the size at that address. The bit in the second column
is the parity of $\lfloor2E\rfloor$ at attempt **three**.

| Addresses | Bit | Full row by four | Board at four |
|:--|:--:|:--:|--:|
| 0, 1, 0, 1 | 0 | No | 819 |
| 0, 1, 10, 11 | 0 | Yes | 3888 |
| 8, 9, 2, 3 | 1 | Yes | 63 |
| 8, 9, 8, 9 | 1 | No | 819 |

There are 10,889 admissible histories of sizes. Group them by their
four reports. Of 4,273 groups, just twenty leave my question open.
Each of those twenty splits like this one. Each bit value leaves
a yes and a no with identical energy histories, all four attempts
spent on reversals.^25^

Thus in every unresolved group the thermal odds are even. Tell me
the bit and they are still even. Elsewhere I already know the answer.

**Would you pay anything for the bit?**^26^

---

**25.** [four_words](../site/studies/proofs/Inspection.v#L78) checks
the displayed examples in Rocq. Add six to $S$ in the printed Rocq
records. Board numbers sum $2^i$ over large sites $i$. The
[exhaustion](../experiments/inspection.py) checks the population and
the twenty splits. Each reversal has weight determined by its energy
change, so equality within each pair holds at every positive temperature.

**26.** I will take payment in places you have to examine.^26a^

**26a.** This particular bit need not be evenly distributed. The equality
concerns the two possible answers *within* each value of the bit.

## 14. The price of an address

Choose the sites you want to examine at four **before** the fourth
attempt. Their sizes and the fourth public report will arrive together.
You can still receive a late bit with the replies.

In the first pair on page 13 the boards differ at $0,1,10,11$.
In the second pair they differ at $2,3,8,9$. The lists are disjoint.
No single address chosen before receiving the bit can serve both.
With the bit you can use site 0 for the first pair and site 2 for
the other.^27^

The calculation works through all 10,889 histories. For each public
prefix through three, collect every pair of rivals that could give
the same complete report and different answers. Choose addresses
meeting every set of disagreements. Check the resulting decisions
on the whole file, including histories on which no extra reading was
needed. The worst costs are two without the bit, one with it early
and two with it late.

This is the most that one bit can save as a factor. Given recipes
of length at most $k$ for the two possible early replies, order
both examinations. When the bit comes, use the appropriate answers.
The cost is at most $2k$.^28^

There is a small assumption in this proof. Both examinations can
be made on the same glass in the same condition. I am going to
withdraw the extra copy I promised on page 1.

---

**27.** Rocq checks [early_site](../site/studies/proofs/Inspection.v#L88)
and [no_late_site](../site/studies/proofs/Inspection.v#L136). The
fixed-prefix search in Python uses the reports through three. Giving
it the fourth report before asking it to name an address would change
the experiment.

**28.** [late_union](../site/studies/proofs/Inspection.v#L17) permits any
population and deterministic passive readings. Fix the public prefix
and absorb a later public reading into the free information when
decoding.^28a^

**28a.** Formally, restrict to each value of that free information,
using the same early lists across restrictions. The union is then
also the same across restrictions. The bound charges only site reads.

## 15. One more attempt

Read one place. Hold it still while the glass takes one further
attempt. It can still license its neighbours. Its own share for
changing size now goes to holding. You can then read again.

I thought I had a good example. On page 13 choose the pair missed
by the first address. Let the reader learn the bit and choose a
second address before releasing the glass. In each history we can
shrink one place so that the two rivals still agree at the second
address. One more release and they can be the very same glass.^29^

Luna asked to see the public counts at five before naming the second
address. The change in $S$ together with the change in population
would tell her the colour of the place that had flipped. There
would be a disagreement on the other colour. She could read it.

Then Luna gave me these histories.

| Bit | No full row | Full row | Differences at four |
|:--:|:--|:--|:--|
| 0 | 2, 11, 0, 0 | 2, 11, 0, 10 | 0, 10 |
| 1 | 10, 3, 8, 8 | 10, 3, 8, 2 | 2, 8 |

The reports are $(7,1,13),(8,0,12),(7,-1,11),(8,0,12)$.
Commit to a site before learning the bit. Again one pair escapes.
**Let both rivals undo the last growth.** Neither touches the clamp.
I can now give Luna all twelve sizes. The glass has forgotten.^30^

---

**29.** [clamped_collision](../site/studies/proofs/Inspection.v#L111)
checks the original timing. [The two ways home](company/release.md)
give the moves. The disturbance costs time as well as imposing a clamp.
The example spends both in one protocol.

**30.** [earlier_reunion](../site/studies/proofs/Inspection.v#L157)
checks the new moves. [whole_board_too_late](../site/studies/proofs/Inspection.v#L171)
rules out any decoder of the late bit, first size and complete board
at five.^30a^

**30a.** Beyond reunion couple each later reading on the same state.
This presumes the state of the size experiment. Handing over a log
of attempted sites would change the result.

## 16. A mark instead of a copy

Give Luna one bit more.

Did a size **in the top row** change during the release?

Suppose we have received the energy bit, however late at four.
In each of the forty unresolved groups which remain, there is a
decisive place in the top row and another in the bottom row. If the
top changed, read the bottom. Otherwise read the top.^31^

It is possible to be in possession of every size in the glass and
lack the one piece of information a person with a single inspection
can use. Someone had to keep an account of a change.

What could keep it for us?

At the window the lead has had time to move, even when the sizes
haven't changed. It has its own way of giving up an impression.
The additional bit we just asked for is an instrument we specified.
I would like to find out whether the glass can supply it.^32^

And I would like to send a question back to the pool. Suppose we
know where to look for evidence of travel, but only after the water
has gone by. What would have to be left at the edge to let us choose
the right place in time?

---

**31.** [Luna's examination](company/luna-review.md) and
[calculation](../experiments/luna/release.mjs). On the four histories
of page 15, demand an answer without this extra report. Even with
every size at five the least conditional error is about 1.825% at
$T=1.5$.^31a^

**31a.** Give the fifth attempt its whole law. The missed pair can
also meet by growing the other site. The two meeting costs are zero
and $10/12$ in energy. The best first addresses are 2 and 8.

**32.** [Red Sky](https://github.com/Protonk/redsky/blob/9e39e76cb5a2236e63e54fc7ac1a9d32a1e836e0/docs/work-window.md)
asked about the interval of work behind a rise.
[A pulso](https://github.com/Protonk/a-pulso/blob/a64a2026d81fac5094cf82469eb2f7eabf45f64c/paper/A-PULSO.md#12018-how-recently-did-the-same-row-do-positive-work)
asks how far back the same row requires us to look. The question
above concerns the time available to choose a measurement.
