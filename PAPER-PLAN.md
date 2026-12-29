# ordinary · How long does nothing take?

*Paper plan · 29 December 2026*

An investigation of the relationship between the activity of matter
and the precision with which it is found to be doing nothing.

> Can a sufficiently long series of unsuccessful observations establish
> that a material has undergone a change in its dynamics?

Give a piece of glass two lamps. Tell the reader what would make
each light up. Let the whole sitting pass with both lamps dark.
Before disclosing a single move, ask the reader to predict how busy
the glass was.

The ambition is a bound that someone studying a different material
with a different instrument could use to price how much activity
a negative result could conceal.

## Typesetting instructions

Follow the book in `~/Desktop/Math/landfall` exactly. The reference
copy is `papers/book/LANDFALL.pdf` in that repository.

Give each page one numbered, titled section of main text. Set aside
a distinct area on that page for its footnotes. Let footnotes have
footnotes of their own. The intended effect is a weird David Foster
Wallace paper.

Gang the notes to Rocq. **What gets ganged to what is still open.**
The reference for that pattern was left unspecified.

## Proposed sequence

Keep [the window](https://protonk.github.io/ordinary/window/) as
Figure 1. Give the experiments separate addresses. Let the reader
try to disprove a claim before turning the page to its argument.

1. **Two dark lamps.** Predict the activity of a specimen that comes
   home. Change the threshold of one instrument and the frequency of
   consultation of the other.
2. **The price of silence.** Derive a bound relating hidden activity,
   precision, duration and the thermal measure of the selected histories.
   Find the weakest assumptions on the material and the observation.
3. **Two ways of doing nothing.** Compare cancellation with scarcity.
   Determine whether the changeover near $t=r^2$ is a genuine phase
   transition. Look for intermediate strategies.
4. **The disappearance of a neighbourhood.** Start with a busy specimen
   and demand its microscopic return. What does it cost to acquire
   quiet and relinquish it? Does the factor $\log m$ survive once we
   sum over all admissible orders of disappearance?
5. **What the instrument remembers.** Use [Parley](parley/README.md)
   to compare answering for every legal history with answering after
   surrendering a specified amount of measure. Price memory and
   precision together.
6. **Puddle or crystal?** Bring back transport, mechanical response
   and crystalline order as independent observations. Ask which results
   survive each definition. Eventually replace the requirement that
   an entire row open together with local stress redistribution and
   plastic transport.

Pair the substantial arguments with small executable calculations.
Check transferable results in Lean as the definitions settle. Keep
the formal claims, the numerical checks and what the reader can
actually see distinct.

## What is provisional

The pilot fixes the two ends of a twelve-site history. The scaling
argument below starts at active thermal equilibrium and leaves the
end free. Bringing those experiments together is a research problem.
The following estimates are working arguments for criticism. They
have yet to be formally checked.

## The experiment we can already do

Use [the strip at 0bd97df](https://github.com/Protonk/ordinary/blob/0bd97dfbc1a2449ea5fc8b8f8447aa777fb9cd32/site/material.js).
Divide the sites into the black and white squares of a checkerboard.
Let $S$ count large sites on black minus large sites on white.
This is half of `bragg`. The detector stays dark for $|S|\le r$.
It reads once per attempt. Each change of size changes $S$ by precisely
one in magnitude. A slip contributes zero. The detector is new. The
ordinary window currently uses a different set of readings.

Prepare three identical rows `1100`, with column zero written on the
left. Take 2,048 attempts, retaining only histories whose twelve sizes
come back to this same state, 819. Temperature is 1.5 in model units.
A second detector watches $H$, the number of equal horizontal and
vertical pairs, which drives the bend in the ruby. It stays dark if
at most three quarters of those pairs are equal. At twelve sites this
means $H\le 15$. Its schedule is specified in advance.

| First detector | Check the second every | Mean size reversals | log₁₀ joint mass |
| --- | ---: | ---: | ---: |
| Unrestricted | Never | 671.02 | −5.28 |
| $r=2$ | Never | 791.05 | −47.01 |
| $r=1$ | Never | 313.10 | −97.60 |
| $r=1$ | 256 attempts | 343.65 | −103.30 |
| $r=1$ | 128 attempts | 476.28 | −109.00 |
| $r=1$ | 64 attempts | 649.03 | −110.90 |
| $r=1$ | Every attempt | 651.23 | −111.19 |

The last column includes the return. The two columns of numbers belong
together. Silence at $r=1$ for this long, together with the return, is
fantastically rare. Each row selects a different family of paths. A
detector never alters a rate. No bit is sampled by a generator.

Two exploratory floating-point calculations agreed to six decimal
places. To reproduce the forward calculation, carry mass $p$ and
mass times the running reversal count $q$. Start with unit mass at
819 and zero counts. Along a size edge $x\to y$ add $p_xP_{xy}$
to the next mass and $(q_x+p_x\mathbf{1}_{x\ne y})P_{xy}$ to the
next weighted count. Discard failing observations at the scheduled
times. Divide the final weighted count at 819 by the mass there.
Slips and stays share a diagonal entry and contribute no reversal.
For the independent check, rebuild the bonds and thermal weights
and work backwards from the required return. The pilot scripts
remain outside the repository.

## Why the length of the sitting might matter as much as the optics

Write $m=3w$, $w$ divisible by four, $M=m+6$, and take $n=Mt$ attempts.
One sweep has $M$ attempts. Use the ordinary positive-temperature law
on the active class, omitting the isolated all-small configuration.
Start in its reversible equilibrium $\pi$. Write $K$ for the number
of reversals, $D$ for the event of a dark first detector throughout.

Here is the scaling argument I would try to break first. Take
$r=\lfloor m^\alpha\rfloor$ with fixed $0<\alpha<1/2$, and $t\ge1$.
Constants may depend on the bath and the fixed geometry.

$$
-\log P(D)\ \asymp\ \min\{mt/r^2,\ m+t\}.
$$

In the regime $t/r^2\to0$, a positive fraction of all attempts are
reversals with probability tending to one given $D$. In the regime
$t/r^2\to\infty$, their conditional mean fraction tends to zero.
The estimate leaves the most interesting region unresolved. What
happens at $t=c r^2$? Does the limiting conditional activity jump?
Does a partially cleared region beat both pure strategies?

The activity here is motion in the size coordinates. Net shear,
self-diffusion and crystalline order are separate questions.

## Working arguments to check

### 1. A bound on how much activity can hide

For any event $A\subseteq D$ of positive path mass, put
$I=-\log P(A)$, in nats. The proposed useful inequality is

$$
\mathbb E[K\mid A]\le C(1+r)^2(t+I).
$$

It says that a narrow and persistent bound on the sum can hide a
great deal of motion only on sufficiently expensive sets of histories.
The ingredient from the material is that the drift of this sum cannot
change arbitrarily far in a single move.

Here is a derivation. Put $P_{xy}$ for the one-attempt size kernel and
$c_{xy}=MP_{xy}$ for $x\ne y$. Define

$$
G(x)=\sum_{y\ne x}c_{xy},\quad
b(x)=\sum_{y\ne x}c_{xy}(S(y)-S(x)),\quad d(x)=b(x)/G(x).
$$

On the active class $G\ge a>0$ uniformly. Indeed every large site
licenses its right neighbour, and each allowed rate is at least
$a=\exp(-5.5/T)$. Thus $G\ge aN$ where $N$ is the large-site count.
Both $G$ and $b$ change by bounded amounts across one edge, uniformly
in width. The locally affected sites are bounded in number. Elsewhere
a rate changes by at most $2/(mT)$ from the common strain. Consequently
$|d|\le1$ and $|d(y)-d(x)|\le C/G(x)$ along each edge.

Take the empirical edge distribution **in expectation** under
$Q=P(\cdot\mid A)$, average it with its transpose, and call this
probability distribution $F$. Let $\nu$ be either marginal and
$R_{xy}=\nu_xP_{xy}$. Reversibility of the original equilibrium path
law makes the relative entropy of the reversed experiment also $I$.
Apply the chain rule in each direction, forget all but the pair at
an average time, and use joint convexity. Then

$$
D_{\rm KL}(F\Vert R)\le I/n,\qquad
\delta=M\sum_{xy}(\sqrt{F_{xy}}-\sqrt{R_{xy}})^2\le I/t .
$$

For $U=F,R$ write $[z]_U=M\sum U_{xy}z_{xy}$. Expansion of the square
and Cauchy–Schwarz give

$$
|[z]_F-[z]_R|\le\delta\|z\|_\infty+2\sqrt{\delta[z^2]_R}.
$$

First take $z=d(x)\Delta S$. Both $[z]_R$ and $[z^2]_R$ equal
$V=E_\nu(b^2/G)$. Symmetry of $F$ replaces $d(x)$ in its average by
$(d(x)-d(y))/2$. Hence $|[z]_F|\le C(1+\delta)$, using
$[{\bf1}_{x\ne y}/G(x)]_F\le 2+2\delta/a$ by the square bound.
This gives $V\le C(1+\delta)$.

Now take $z=\Delta(S^2)$. Its $F$ average is zero and its $R$ average
is $\bar G+2E_\nu[Sb]$, with $\bar G=E_\nu G$. On the union of the
two supports $|z|\le(2r+1){\bf1}_{x\ne y}$. It follows that

$$
\bar G\le 2r\sqrt{\bar G V}+
 (2r+1)(\delta+2\sqrt{\delta\bar G}).
$$

Absorb the square roots to obtain
$\bar G\le C(1+r)^2(1+\delta)$.
Finally $[{\bf1}_{x\ne y}]_F=E_Q K/t\le 2\bar G+2\delta$.
This proves the claimed bound if the stated uniform estimates hold.
No independence of successive increments was used.

### 2. Two ways to pay for a dark record

**Scarcity.** Start with just one large site and keep the same sizes.
This state has equilibrium mass at least $\exp(-Cm)$ and at most four
addresses can change. For $r\ge1$ the joint price is at most $C(m+t)$.
Section 1 already implies the long-sitting conclusion.

**Cancellation.** There is also an upper bound
$C[mt/r^2+\log m]$ on the price, even with $H\le 5m/4$ imposed at
every attempt. To see this, use the trial function

$$
f(x)=(1-|S(x)|/r)_+\,{\bf1}_{H(x)\le 5m/4}.
$$

Two elementary equilibrium estimates make the quotient work.

* For the unrestricted Gibbs measure, temporarily put back the
  all-small state. Its energy is $11m/6$. Under uniform sizes the
  mean energy is $7m/6-1/4$. Jensen's inequality bounds the Gibbs
  normalisation from below by $2^m\exp[-(7m/6-1/4)/T]$. Thus the
  isolated state and the layer $H\ge 5m/4-4$ have exponentially
  small mass.
* Cut the strip into two equal periodic strips of even width, keeping
  the common elastic term. The change in bond energy is bounded by a
  constant. In the Boltzmann weight, write
  $\exp(N^2/(mT))=E\exp(ZN\sqrt{2/(mT)})$ for a standard Gaussian $Z$.
  This identity is just an integral. After normalisation the cut
  measure is a mixture of two independent identically distributed
  halves at a common field. Translation by one column in the second
  half reverses its checkerboard sign. Thus $S$ has the law of a
  difference of two independent copies conditional on that field.
  Bin a half score in intervals of length $r/2$. Equal-bin pairs
  have mass $\sum p_i^2\ge c r/m$. A difference at most $r+1$ in
  magnitude involves only a bounded number of neighbouring bins,
  and each shifted inner product is at most $\sum p_i^2$. Integrate,
  restore the bounded seam cost, and remove the isolated state.
  Therefore $\pi(|S|\le r/2)\ge c r/m$ and
  $\pi(|S|\le r+1)\le C\pi(|S|\le r/2)$ for large $m$.

Kill $P$ on leaving the two allowed bands, giving the self-adjoint
matrix $U$ in $L^2(\pi)$. The Dirichlet quotient
$\langle f,(1-U)f\rangle/\|f\|^2$ is at most $C/r^2$, by the two
estimates and the unit step of $S$. A crossing of the $H$ boundary
starts or ends within four of that boundary. All other differences
of $f$ have magnitude at most $1/r$. For even $n$, nonnegativity of
the entries, then Jensen on the spectral measure, bound the probability
of staying inside below by $\|f\|^2(1-C/r^2)^n$. Round the duration up
one attempt if needed. The extra logarithm is absorbed for the stated
power-law widths.

**Short sittings.** If $t=o(r^2)$ this second price is $o(m)$.
Under equilibrium, the mean fraction of times with $H>5m/4$ is
exponentially small in $m$. Even after conditioning, with probability
tending to one at least half the times satisfy the contact check.
At those times at least $5m/12$ bonds are unlike, so at least
$5m/48$ small sites are licensed. On a path with this many available
steps, suppressing all but a sufficiently small fraction of reversals
costs $\exp(-cmt)$ by the bounded-increment martingale inequality
applied to reversals minus their one-step conditional means under
the original chain. This is the proposed argument for the short-sitting conclusion.

### 3. Why a third, cheaper mechanism would be a surprise

Return to Section 1 with $A=D$. If $\bar G\ge\epsilon m$ for a
fixed small $\epsilon>0$, that argument gives $I\ge cmt/r^2$ for
large $m$. Otherwise a positive fraction of the occupation measure
must lie above the contact threshold. Projecting the conditioned path
onto a random endpoint of a random edge costs at least $cm$ in
relative entropy, since its original law is $\pi$.

There is a second price for the low-$\bar G$ case. Write
$u=\sqrt{\nu/\pi}$. By reversibility and the symmetry of $F$,

$$
\frac12\sum_{x\ne y}\pi_x c_{xy}(u_x-u_y)^2\le 2\delta.
$$

Fix a column $o$. On the event that four consecutive columns beginning
there are entirely small, find the first occupied column to their right.
Choose a large site in it by a fixed rule. Grow its three successive
left neighbours in the same row. The first growth costs at most $1/4$.
Each of the next two costs at most $-1/4$. A rim site has one diagonal,
which is small on those two steps. A middle site has two diagonals
and the orthogonal change alone is $-2$. Each growth increases the
elastic energy by less than one. So the final state has energy lower
by at least $1/4$.

Each intermediate map is injective. Starting at $o$, the first
occupied column of the image tells us where the inserted run begins.
Erase the known number of inserted sites to reverse the map.
For the set $L_o$ of such starts and final map $J$, the norm of
$u(Jx)$ on $L_o$ with weights $\pi_x$ is at most $\exp(-1/(8T))$.
Telescope $u(x)-u(Jx)$ over the three moves. Each intermediate
Boltzmann ratio is bounded and every rate is at least $a$ there.
Injectivity and the displayed inequality therefore give

$$
\sqrt{\nu(L_o)}\le e^{-1/(8T)}+C\sqrt\delta.
$$

If $\delta$ is sufficiently small, a fixed positive fraction of the
four-column intervals are occupied in expectation. Summing over $o$
and charging each large site at most four times gives
$E_\nu N\ge c m$, contradicting small $\bar G$. Thus the latter case
also costs $I\ge ct$. This gives the claimed lower bound up to constants.

### 4. How often must we look?

Give the contact detector one bit every $g$ sweeps including the two
ends. Take $t$ a multiple of $g$. Retain only dark reports from both
detectors. The following is a way to separate preparation from motion.

* For $g=o(r^2)$ the active conclusion should hold through arbitrarily
  many intervals. From any state passing the contact check,
  $E\le (5/4+1/6+1/4)m=5m/3$. With $N\le m/200$ the energy is at least
  $11m/6-4.5m/200$. The number of such states is at most
  $\exp[m h(1/200)]$, where $h$ is binary entropy in nats.
  At $T=1.5$, detailed balance at each possible time bounds the
  chance of visiting that sparse set in one interval by
  $(1+gM)e^{-cm}$, uniformly over passing starts. Here
  $c= (1/6-4.5/200)/1.5-h(1/200)>0$.
  The chain rule for relative entropy, applied by intervals, bounds
  the expected fraction visiting that set by
  $(I g/t+\log 2)/(cm-\log(1+gM))$. The all-times contact trial
  makes this vanish. On the remaining intervals $G\ge am/200$.
  Use the same martingale bound to conclude.
* For $g\gg r^2\log m$, start with only the middle row large. It
  passes both checks. Shrink that row in column order to one survivor,
  hold, then reverse before the next contact reading. Every step keeps
  $|S|\le1$. This costs at most $C(m\log m+g)$ per interval and
  $Cm$ for preparation. Section 1 now gives a vanishing reversal
  fraction. The logarithm comes from paying for one prescribed order
  of changes. What does summing over *all* legal orders do to it?

The same itinerary works between two specified copies of the full
middle row. The short-time result for a prescribed microscopic bridge
needs its own argument. Equilibrium preparation and reunion are
different experiments.

The paper should also ask what it costs to keep the lost histories.
For size paths with dark reports, conditional Shannon entropy in nats
is at least $E[K\mid A]\log M-I$, since every flip has mass at most
$1/M$. An upper bound is $m\log 2+n\log 2+E[K\mid A]\log m$, by
recording the start, the reversal times and the addresses. In the
two extreme regimes this separates a positive fraction of
$mt\log m$ from a vanishing fraction. Disclosing the two endpoints
afterwards changes the entropy by at most $2m\log 2$ on average.
That assertion does not fix a particular bridge.

## A Parley challenge

Require answers for **every** legal history. For the same pair of dark
reports, including the contact check at every attempt, here is a family
of completely busy returns. Begin with just the middle row large.
Select $k=w/4$ black and $k$ white sites in the top row. Grow them all,
alternating colours. Now shrink them all, alternating colours. Choose
each of the four orders independently.

The middle row licenses every reversal. The signed score stays within
one. At most $w/2$ new vertical agreements can appear and the horizontal
agreement count started at its maximum. Thus $H\le 3w+w/2<15w/4$.
All $(k!)^4$ orders return home after $4k=w$ actual changes. A history
with no size changes at all also passes both tests and has the same
endpoints. Repeat the circuit and pad the last incomplete block with
stays. Even if the endpoint is disclosed, the worst-case information
needed to name an entire size history grows as $mt\log m$. This
includes the long regime where the thermal entropy for the first
detector alone is a vanishing fraction of that scale.

Here the same two preparations of the measuring apparatus admit
exactly the same constructed set of busy returns. Their total weight
among the rest is a separate calculation. Neither the number of legal
returns nor the number of syntactically possible records of the lamps
estimates that share.

## Company to keep

[Garrahan and colleagues](https://arxiv.org/abs/cond-mat/0701757)
established active and inactive trajectory phases in constrained glass
models. [Bodineau and Toninelli](https://arxiv.org/abs/1101.1760)
studied large deviations of activity and their finite-size scaling.
[Katira, Garrahan and Mandadapu](https://arxiv.org/abs/1710.04747)
examined the surroundings of imposed inactive regions in space and
time. [Jack, Nemoto and Lecomte](https://arxiv.org/abs/1912.02465)
studied dynamical phase coexistence in the FA model.
[Chetrite and Touchette](https://arxiv.org/abs/1405.5157)
give a general framework for conditioning Markov paths on rare events.

The proposed contribution is the joint dependence on a hard bound on
a signed structural reading, duration, actual hidden activity and the
spacing of a second report. The order estimates alone do not establish
a singularity, a unique scaling function, or priority in the literature.
