# sol · a reservoir for a prescribed return

I use ordinary `d35ccff` and the width extension in
[the plan](../../PAPER-PLAN.md). Write $x$ for either the full
middle row with the other two rows small, or three rows of
repeated `1100`. Columns begin at zero. Take $T>0$ fixed,
$w$ divisible by four, $m=3w$, $M=m+6$, $n\ge M$ attempts
and $1\le r\le m$. Let $E$ require

$$
X_n=x,\qquad |S_i|\le r,\quad H_i\le5m/4\quad(0\le i\le n).
$$

For sufficiently large $m$ and $1\le r\le c_T\sqrt m$ with a
sufficiently small fixed $c_T>0$,

$$
-\log P_x(E)\asymp_T m+n/r^2. \tag{1}
$$

The upper price holds for all $1\le r\le m$. The lower price of
order $m$ holds even with open optics. The return is microscopic
in the sizes. Both lamps are dark at every attempt. I give the
construction first. It pays for motion from the prescribed $x$
to a useful interior state and back.

## 1. Where can we go?

Cut the ring into tiles of four whole columns. A tile on which
a target $y$ agrees exactly with $x$ is an anchor. Write $g_i$
for the lengths in tiles of consecutive runs between anchors,
including the wrap. There are constants $\delta,C>0$ depending
only on temperature such that, in active equilibrium $\pi$, except
on a set of mass at most $m^{-10}$ for sufficiently large $m$,

$$
\#\{\text{anchors}\}\ge\delta m,\qquad
\sum_i g_i^2\le Cm,\qquad H(y)\le29m/24. \tag{2}
$$

Call these targets good. To see (2), first include the all-small
state in the Gibbs sum. Changing all twelve bits of a tile costs
at most $12\cdot5.5$ in energy. Given the exterior, the chance
of a match is at least $p=2^{-12}e^{-66/T}$. The same bound holds given any
prefix of tiles. At each prefix, split off a fraction $p$ of
the mass there from the branch on which the next tile matches.
Mark this part and retain both parts, with the remaining tiles
distributed as before given the prefix and next tile. Every prefix
of marks therefore splits in proportions $p$ and $1-p$. The
anchors contain these independent marks of density $p$. More
marks only decrease the sum of squared gaps.

Here are details for the gap estimate. With probability
$1-O(m^{-12})$ there is no run of $L=\lceil C_1\log m\rceil$
unmarked tiles, by a union bound for large $C_1$. Count the
unmarked intervals of lengths $1$ through $L$, with all starting
points. Their expected number is at most $m/p$. Changing a single
mark affects at most $L(L+1)/2$ intervals. The bounded differences
inequality puts the chance of exceeding $2m/p$ below
$\exp(-c m/L^4)$. Without a long run this count is the sum of
$g_i(g_i+1)/2$ for the Bernoulli gaps. A binomial tail gives
the anchor count. Finally the uniform mean energy is
$7m/6-1/4$. Jensen bounds the Gibbs sum below by
$2^m e^{-(7m/6-1/4)/T}$. Since energy dominates $H$, failing the
last test costs exponentially small mass. This estimate also
covers the all-small state, so conditioning on activity preserves
(2) with the stated error.

## 2. A useful target exists

Choose $0<\rho<\min(\delta/2,1/4096)$ and let
$q=\min(r,\rho m/16)$. I first take $m$ and $q$ sufficiently
large. Kill the size kernel on leaving the good targets with
$|S|\le q$. Write $U$ for the restriction. There exists a target
$y$ in this set with

$$
U^{2j}(y,y)\ge 2^{-m}e^{-C_Tn/q^2}
\quad\text{for every }0\le2j\le n. \tag{3}
$$

Use $f=(1-|S|/q)_+{\bf1}_{\rm good}$. For clarity the two
equilibrium estimates needed here are

$$
\pi(|S|\le q/2)\ge c_T q/m,\qquad
\pi(|S|\le q+1)\le C_T\pi(|S|\le q/2).
$$

As in the plan, cut into two periodic strips of even width,
retaining the common strain. The bounded seam energy changes
probability ratios by at most a constant. With $N$ large sites,
write $e^{N^2/(mT)}=E e^{ZN\sqrt{2/(mT)}}$ for standard normal
$Z$. Before removal of the isolated state this gives a mixture
of independent identical halves. Translation by one column in
one half reverses its score. Thus conditional on the field the
total score has the law of a difference. In bins of width $q/2$,
equal-bin pairs have probability $\sum p_j^2\ge c q/m$. A
difference of magnitude at most $q+1$ uses only a bounded number
of shifts, each with probability at most $\sum p_j^2$. Integrate,
restore the seam and remove the isolated state.

Extend $f$ by zero. In its Dirichlet form, edges with either
endpoint failing (2) contribute at most $2m^{-10}$ by stationarity.
Other edges have squared difference at most $1/q^2$ and contribute
only inside $|S|\le q+1$. Since
$\|f\|_\pi^2\ge(\pi(|S|\le q/2)-m^{-10})/4$, the largest eigenvalue
of $U$ is at least $1-C_T/q^2$. For the largest even exponent
at most $n$, the trace is at least that eigenvalue to that power.
There are at most $2^m$ diagonal entries. Choose a largest one.
At this same state every smaller even power has diagonal at least
as large, by the spectral measure of the self-adjoint contraction.
This proves (3). Choosing the target before knowing the travel
time is useful.

## 3. Buy the journey in a bounded number of batches

Set $h=\lfloor\rho m\rfloor$. Choose $h$ anchors. On each reserve
the first two top sites. Their vertical neighbours are large in
both preparations and stay large. Either site may be toggled at
any time. Initially one gives a positive score step and one a
negative step. All other anchor sites stay fixed.

In each run of $g_i$ tiles choose a spanning tree of the run
attached to the first middle site of the anchor immediately on
its right. This root is large. Fill the run from the root out,
skipping large sites. Then erase the sites small in $y$ in reverse
tree order. Each parent is still large when needed. This gives
a fixed legal word of length $\ell_i\le24g_i$ in each run,
independent of all the other words and the reserved sites.

We need only a fixed number $J$ of batches, with $1/J<\rho/8$.
Each run contributes a triple consisting of its site count,
its final change in score, and its final change in $H$ with the
anchors untouched. The triples add, since no bond joins two
runs. Their squared lengths sum to $O_T(m)$ by (2). Assign runs
independently to uniform batches. Each batch sum has its expected
value, the total divided by $J$, up to error $m^{2/3}$ in each
coordinate with probability tending to one, by Chebyshev and
a union bound. Fix such an assignment.

Complete the batches in order. Within each use **any** interleaving
respecting each run's word. Ignoring reserved sites, at completed
batches the score and contacts interpolate between their initial
and final values up to $Jm^{2/3}$. A partial batch involves at
most $m/J+m^{2/3}$ sites, each affecting at most four contacts.
Thus throughout the main words the score has magnitude below
$h/2$ and the contact count is at most

$$
\max(H(x),H(y))+4m/J+o(m).
$$

Here $S(x)=0$, $|S(y)|\le q$, and $H(x)$ is $m$ or $7m/6$.
Changing the reserved sites can add at most $8h$ contacts, still
within the margin $5m/4-29m/24=m/24$.

## 4. Keep the score dark

After each main flip make a reserved flip of the opposite sign.
If the current score contribution from changed reserved sites
is $v$, there are $h-v$ available positive steps and $h+v$
negative ones. Before the pair the total is zero, so $|v|<h/2$.
Each correction has at least $h/2$ choices. The total score
visits only $-1,0,1$ during these pairs.

At the end clear the changed reserved sites, alternating between
the two signs as long as both remain, then moving monotonically
to $S(y)$. This also stays inside the band. If the two counts
are $u,v$, there are at least $u!v!$ cleanup orders.

Write $K_0=\sum_i\ell_i\le2m$ and $K_j$ for the length of batch
$j$. The number of main orders alone is

$$
\frac{\prod_{j=1}^J K_j!}{\prod_i\ell_i!}
\ge m^{K_0}e^{-C_Tm}.
$$

Indeed $k!\ge m^ke^{-m}$ by the exponential series and
$\sum_i\log(\ell_i!)\le\sum_i\ell_i^2=O_T(m)$. The orders give
distinct size paths since their addresses determine the run.
Each step weighs at least $a/M$, $a=e^{-5.5/T}$. Thus the
main orders and the $(h/2)^{K_0}$ choices for correction together
pay for all $2K_0$ attempts up to a factor $e^{-C_Tm}$. For
each such prefix the cleanup weighs at least
$u!v!(a/M)^{u+v}\ge e^{-C_Tm}$ by the same factorial estimate.
There are at most $2h+1$ possible total lengths. For one length
$b\le5m$ the dark travel mass from $x$ to $y$ is at least
$e^{-C_Tm}$. Reversing these paths multiplies their total mass
by $\pi_x/\pi_y\ge e^{-C_Tm}$.

## 5. Join the pieces

For $n\ge 11m$ use those two journeys, the return (3) of length
$2\lfloor(n-2b)/2\rfloor$ between them and, if needed, one
initial unchanged size of probability at least $6/M$. This proves
the upper price in (1) since $q\ge\rho r/16$.

For $M\le n<11m$ use the reserved pairs directly at $x$. Change
$k\le h$ sites of each sign in alternating order and undo them
in alternating order. This costs at most $C_T m$ for $4k$
attempts from the $(k!)^4$ orders, with the same contact margin.
Use full circuits, one partial circuit and at most three unchanged
attempts. The number of circuits is bounded in terms of $\rho$.
The same construction for arbitrary $n$ costs $O_T(m+n)$ and
covers bounded $q$ at large $m$, where $r$ is bounded too.
At the finitely many smaller widths, unchanged sizes suffice
after enlarging the constant.

## 6. Why it has to cost this much

For the return charge alone, start from $x$ and let $d_i$ count
sites differing from $x$. For the first $b_0$ attempts, where
$b_0$ is the largest even integer at most $am/100$, there are
at least $m/3-b_0$ large sites. They license distinct right
neighbours. The chance of decreasing $d_i$ is at most $b_0/M$.
Its conditional drift is at least

$$
\{a(m/3-b_0)-2b_0\}/M\ge a/8 .
$$

Bounded martingale differences give $P^{b_0}(x,x)\le e^{-c_Tm}$
for large $m$. For $n\ge b_0$, $\lambda^n\le\lambda^{b_0}$ on
$[-1,1]$ since $b_0$ is even. The spectral measure at $x$ gives
the same upper bound for $P^n(x,x)$.

For the precision charge, when $H\le5m/4$ at least $5m/12$
orthogonal bonds are unlike. Thus at least $5m/48$ small sites
are licensed. The probability of $E$ with $K<c_T n$ is at most
$e^{-c'_T n}$ by the bounded differences inequality for reversals
minus their conditional means, for sufficiently small $c_T>0$.
For the remaining paths the [return certificate](sol.md) gives

$$
P_x(E,\ K\ge c_Tn)
\le \exp\{-c_T n/(256r^2)+C_Tn/M\}.
$$

This gives a lower price of order $n/r^2$ when $r^2/M$ is
sufficiently small and $n/r^2$ is large. The return charge
alone covers bounded $n/r^2$. At radii comparable with the width
the precision charge could fail for very long durations, since
the first lamp can become incapable of lighting.

## 7. Which bridges remain active?

If $t=n/M\to\infty$, $r\to\infty$ and $r^2=o(m)$, the price in
(1) is $o(n)$. The contact argument in §6 then shows that a
positive fraction of attempts are reversals with probability
tending to one given $E$.

For contact checks spaced $g$ sweeps apart, take $t$ a multiple
of $g$, $T=1.5$, $g=o(r^2)$ and $t/g\to\infty$ in the plan's
range $r=o(\sqrt m)$. The same activity conclusion holds on a
prescribed return. Indeed the event contains $E$. From each
passing state the chance of reaching at most $m/200$ large sites
in one interval is at most $(1+gM)e^{-cm}$ by the energy and
counting estimate in [the plan](../../PAPER-PLAN.md), §4.
Chain relative entropy over the intervals and project each to
that indicator. The expected fraction of intervals making such
a visit is at most

$$
\frac{C_T(m+n/r^2)g/t+\log2}{cm-\log(1+gM)}
=O_T(g/t+g/r^2)+o(1).
$$

On the other intervals the reversal probability is bounded below
at every attempt. The same martingale estimate applies since the
total price is $o(n)$.

## 8. A bounded number of sweeps

For $M\le n\le A M$ there is a separate argument which even allows
omission of all contact checks. Let $d=P(x,x)$. After $k$ reversals
the diagonal differs from $d$ by at most $C_T k/M$, by the same
local rate calculation as for the drift. Also $d\le 1-c_T$ since
$x$ is busy. I claim there is $\eta>0$ depending only on $A,T$
with $P_x(E)\ge(d+\eta)^n$ for all sufficiently large $m$.

We already have $P_x(E)\ge b^n$ for fixed $b>0$ by §5. This
suffices if $d\le b/2$. Otherwise choose $k=\lfloor\epsilon n\rfloor$
with $\epsilon>0$ small enough that $k\le h/2$. Select $4k$ dates
for a circuit on the reserved sites at $x$. Toggle $k$ distinct
sites of each sign, then undo the changes, alternating signs on
both legs. Put unchanged sizes everywhere else. Writing
$(h)_k=h!/(h-k)!$, the total weight is at least

$$
\binom n{4k}(h)_k^2(k!)^2(a/M)^{4k}
(d-2C_Tk/M)^{n-4k}
\ \ge\ d^n(c_{A,T}/\epsilon^2)^k .
$$

Indeed the binomial is at least $(n/(4k))^{4k}$,
$(h)_k\ge(h/2)^k$ and $k!\ge(k/e)^k$. The diagonal term loses
at most a factor $\exp(C_{A,T}k)$ against $d^n$ since $d>b/2$.
Taking $\epsilon$ sufficiently small proves the claim.

For $0<u<1/2$ sufficiently small, summing over the possible dates
of at most $un$ reversals gives

$$
P_x(K\le un)^{1/n}
\le e^{\mathcal H(u)}(d+C_TAu)^{1-u}
$$

where $\mathcal H$ is binary entropy in nats. The right side tends
uniformly to $d$ as $u\downarrow0$. Choose it below $d+\eta/2$.
Consequently every event containing $E$ has exponentially small
conditional mass of these low-activity histories at bounded
durations.

These arguments leave open the prescribed return with only a
bounded number of contact reports over a diverging number of
sweeps $t=o(r^2)$. The reservoir controls its joint price. The
order-$m$ return charge prevents the interval estimate from
settling that activity question.
