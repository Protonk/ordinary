# sol · how much does coming home buy?

I used ordinary `d35ccffb46e2c3d8960d44793fafb81e352bf113`. My
[question](sol-first.md) preceded the prediction recorded at
`c564c67`. The prediction survives. A reversible material can be
prepared by hand and made to return, with no preparation term in the
bound. We have to pay for the return. A material with a clock can
beat the square even on a closed path. The power of the radius that
then suffices in the duration term is three, and three is sharp.

## 1. What the instrument sees

Take a finite Markov kernel $P$, $n$ steps and $M>0$ attempts per
unit time. Write $t=n/M$. For an edge $x\to y$ let

$$
a=S(y)-S(x),\quad |a|\le1,\qquad
p(x)=E_x a^2,\qquad b(x)=M E_x a.
$$

The subscript $x$ denotes one step. Let $D$ require $|S|\le r$
at every time including both ends, $R=\max(1,r)$, and
$K=\sum a^2$. For the strip, $K$ counts size reversals. A jump of
size zero can bring an entirely new state. We learn nothing about
the number of such jumps from $K$.

Here is one sufficient local hypothesis, at every dark start.

$$
E_x\big[((b(x)-b(y))a)_+\big]\le Lp(x). \tag{1}
$$

For unit score moves this bounds the **mean opposing change of
drift per score move**. For example, after an upward step, count
only a decrease of the drift. The departing step can leave the
band. Invisible steps pay zero. There is no assumption on the
variation of the total rate, or on how small it may be.

Let $\mathbb P_\mu$ denote the path law with initial distribution
$\mu$. For any other initial law $\mu'$ put

$$
\Sigma(\omega)=\log\frac{\mathbb P_\mu(\omega)}
                         {\mathbb P_{\mu'}(\omega^\leftarrow)}.
$$

Use $+\infty$ for a missing reverse. Both laws use the same kernel.
Then

$$
E_\mu\!\left[{\bf1}_D
 \exp\left(\frac{K}{256R^2}-\frac{\Sigma}{2}\right)\right]
\le \exp(Lt/32). \tag{2}
$$

In particular, for every $A\subseteq D$ of positive probability,
with $I=-\log\mathbb P_\mu(A)$, Jensen gives

$$
E_\mu[K\mid A]\le
256R^2\left(I+\tfrac12 E_\mu[\Sigma\mid A]\right)+8LR^2t. \tag{3}
$$

For a reversible kernel with positive equilibrium $\pi$, three
choices are especially useful.

* Start in equilibrium and use $\mu'=\pi$. Then $\Sigma=0$.
* Start at $x$ and require return to $x$. Take both initial laws
  concentrated at $x$. Again $\Sigma=0$ on the selected paths.
  The price $I$ includes reunion. Any distribution of starting
  states works for a requirement of return to one's own start.
* Prescribe $x$ and $y$ as the two ends. Start the reverse
  experiment at $y$. Now $\Sigma=\log(\pi_y/\pi_x)$, so the
  price in parentheses is the mean of the forward and backward
  prices for the event and its reversal.

No time symmetry of the event is needed. A lamp with an irregular
schedule can select the event. The band on $S$ still has to hold
throughout.

In `site/material.js`, changing one site changes its own contribution
to $b$ by at most two. At most four orthogonal and two diagonal
neighbours have changes bounded by one each, since their signs
stay fixed. Elsewhere the gate stays fixed and the elastic part of
the flip cost changes by $2/m$. Metropolis acceptance is
$1/T$-Lipschitz in cost. Thus $L=8+2/T$ works at every width for
the stated continuation of the strip. This uses the bound on the
sum of influences. The shape of the lattice plays no further role.
The numerical constants in (3) give a vacuous estimate for the
twelve-site pilot.

## 2. A one-step test

I give the proof with both directions of the experiment, then use
the same test going forward alone. Assume $L>0$ throughout, taking
a limit for $L=0$. Choose $H=8RL$ and set

$$
g(x)=\max(-1,\min(1,b(x)/H)),\quad
V=S(y)^2-S(x)^2+2R g(x)a,\quad
W=R[(g(x)-g(y))a]_+.
$$

Use $Y=a^2/2-V+W$ and $\theta=1/(128R^2)$. The term $W$ is
nonnegative, has the same value in either direction and satisfies
$E_xW\le RLp(x)/H=p(x)/8$ by monotonicity and the Lipschitz
constant of clipping. For $|S(x)|\le r$,

$$
E_x V=p(x)+2(S(x)+R g(x)) b(x)/M
       \ge p(x)-RH/(2M).
$$

Indeed $|b|(1-|g|)\le H/4$. Thus
$E_xY\le-3p(x)/8+RH/(2M)$. The first draft bounded
$|V|$ by $4R|a|$. As the reader pointed out, the next step can
exit the band. The corrected estimate uses only the starting score.

$$
|a^2/2-V|=|-a^2/2-2(S(x)+Rg(x))a|\le4.5R|a|.
$$

Since $W\le2R|a|$, we have $|Y|\le6.5R|a|$, so
$E_xY^2\le43R^2p(x)$. Using $e^u\le1+u+u^2$ for $|u|\le1$,
and $43/128<3/8$, gives

$$
E_x e^{\theta Y}\le \exp(\theta RH/(2M)). \tag{4}
$$

Iterate (4), killing on exit. For either initial law the integral
of $\exp(\theta\sum Y)$ on $D$ is at most $\exp(\theta RHt/2)$.
On every edge, the average of $Y$ in the two directions is

$$
a^2/2-R(g(x)-g(y))a+W\ge a^2/2.
$$

Sum on dark paths with weights
$\sqrt{\mathbb P_\mu(\omega)\mathbb P_{\mu'}(\omega^\leftarrow)}$.
Cauchy–Schwarz bounds the result for the exponential of the averaged
sum by the geometric mean of the two integrals. This is (2).

The same proof handles a score in Euclidean space with $a$ the
displacement vector, squares replaced by squared lengths and products
by inner products. Use projection of $b/H$ onto the unit ball and
the sufficient condition $E_x[\|b(y)-b(x)\|\|a\|]\le Lp(x)$.
Projection is nonexpansive. The lost sign improvement is the only
change in this version.

## 3. Going forward alone

Replace (1) by $E_x|b(y)-b(x)|\le Lp(x)$. This time a change in
drift during an invisible step counts. No reverse probabilities are
used. On any dark event $A$ requiring exact return,

$$
E_\mu[K\mid A]\le256R^2 I+16LR^3 t. \tag{5}
$$

With free ends add $8R^2$ on the right. Keep $V,Y,\theta$ and the
definition of $g$, now using

$$
H=16R^2L,\qquad W=2R^2|g(y)-g(x)|.
$$

Again $E_x W\le p(x)/8$. Since $W\le4R^2$,

$$
E_xY^2\le 2(4.5R)^2p(x)+8R^2 E_xW\le43R^2p(x).
$$

We have $|\theta Y|\le 8.5/128$, hence (4) still holds.
Put $U=S^2+2RSg$. On a dark edge

$$
U(y)-U(x)=V+2R S(y)(g(y)-g(x)),\qquad
Y\ge a^2/2-(U(y)-U(x)).
$$

The last difference telescopes. Its sum vanishes on a return, and
$-R^2\le U\le3R^2$ on the band. Iteration and Jensen give (5) and
the free-end correction. The extra factor $R$ comes from multiplying
the change of $g$ by the score, where the reversed experiment only
multiplied it by the step.

## 4. Examination result

Here is a family witnessing sharpness of the cubic term. Fix a
large positive integer $d$ and let $h$ tend to infinity through its
multiples. Use

$$
M=h^3/d,\quad \ell=2h^2,\quad u=dh,\quad r=2u,\quad
B=h^5,\quad n=B\ell .
$$

The state carries an integer score $s\in[-M,M]$, a clock
$j\in\{0,\ldots,\ell-1\}$ and a sign $\sigma$. At zero on the
clock choose $\sigma=-1$ if $s>0$ and $+1$ otherwise. Keep it for
the whole block. Advance the clock by one modulo $\ell$ per step.
Write $q_j=\min(j,\ell-j)$ and define the drift

$$
b(s,j,\sigma)=
\operatorname{clip}_{[-M,M]}
\big(\sigma q_j-\operatorname{sgn}(s)(3|s|-M)_+\big).
$$

Move up or down by one with probabilities $(1\pm b/M)/2$.
The wall term keeps the chain finite, forcing the inward step at
either end. The signed pulse changes by at most one even when the
sign changes. The wall term changes by at most three. Thus
$|\Delta b|\le4$ everywhere.

Start at $c=(0,0,+1)$ and use the reachable states. They form an
irreducible chain. From each, one can walk straight to zero and
alternate zero and one until the clock reads zero. Parity agrees
because $\ell$ is even. Each such step has probability at least
$1/4$ for large $h$.

In the central region $|s|\le M/3$ the increments in a block with
fixed sign have prescribed means $\sigma q_j/M$. Their total mean
is $\sigma h^4/M=\sigma u$. First generate these independent
increments without walls. The chance that any partial sum differs
from its mean by more than $u/4$ is at most

$$
\varepsilon=2\exp(-u^2/(32\ell))=2\exp(-d^2/64).
$$

For instance the centered increments have conditional exponential
moments at most $e^{\lambda^2/2}$ by the length-two range bound.
Stop the exponential supermartingale at the first crossing and
optimize over $\lambda$ in each direction.

From $|s|\le5u/4$ the mean path runs monotonically to a point of
magnitude at most $u$. On the good event the whole path has
magnitude at most $3u/2<M/3$, and the endpoint again has magnitude
at most $5u/4$. So these same draws work with walls. Repeat for
$B-1$ blocks. In the final block prescribe a straight walk to
zero and alternate to fill the remaining even time. This fits in
$\ell$ steps and returns every register to its initial value.

For $A=D\cap\{X_n=c\}$ we have $K=n$ and, for $\varepsilon<1/2$,

$$
\mathbb P_c(A)\ge(1-\varepsilon)^{B-1}4^{-\ell},
\qquad
\frac{R^2 I}{n}\le 4d^2\varepsilon+\frac{4d^2\log 4}{h^3}.
$$

First make $d$ large and then $h$ large. The displayed fraction
can be arbitrarily small. Also $R^2t/n=4d^3/h\to0$. This answers
the examination in the negative. More generally, for any
$f(R)=o(R^3)$, $f(R)t/n=f(2dh)/M\to0$ at fixed $d$. Thus no
universal constant in front of $R^2 I+f(R)t$ works here.

Two possible objections can be tested on the same family.

* **Every move should have a reverse.** Let $P^*$ be the stationary
  time reversal. Use $(1-1/M)P+P^*/M$. Every step still has unit
  magnitude. The drift changes at each vertex by at most two, so
  its edge differences are at most eight in both directions. The
  price increases by at most $2n/M$.
* **Start in stationarity.** There are at most $2\ell(2M+1)$
  states. From one of maximal stationary mass, the walk to $c$
  above takes at most $M+\ell$ steps. Stationarity at that duration
  gives $\pi(c)\ge 4^{-(M+\ell)}/(2\ell(2M+1))$. Requiring this
  start adds $O(M+\ell+\log(M\ell))$ to the price, negligible after
  multiplication by $R^2/n$. The mixture has the same stationary
  law.

## 5. Giving away the return

Even a reversible example can defeat (3) if one replaces $I$ by
the price of darkness **conditional on reunion**. Take even
$n=M$, $r=1$. Use the integer score $s\in[-M,M]$ with up and
down probabilities $(1\mp s/M)/2$. This is the Ehrenfest walk
with $b=-s$, $L=1$. Add a label with $2^n$ values. Preserve the
label when crossing the edge $\{0,1\}$ and draw it uniformly on
every other edge. The binomial score law times uniform labels is
reversible, since both label kernels are symmetric.

From score zero and a specified label, the alternating path on
$\{0,1\}$ returns dark with probability at least $2^{-n}$. The
total probability of returning by all other paths is at most
$2^{-n}$, since the last redraw has to hit the specified label.
Thus $\mathbb P(D\mid\text{return})\ge1/2$, while $K=n$ and
$t=1$. A free reunion would put a constant on the right against
arbitrarily large $n$ on the left. The joint price is of order
$n$, since the alternating path weighs
$2^{-n}(1+1/M)^{n/2}$.

## 6. Limits of the test

The [independent check](../../experiments/sol.py) enumerates a
small clock, checks the local inequalities, counts the good
partial sums of a block with integer weights and computes the
label example. The order arguments above do the work at large
width. No simulation of a rare full return is needed.

The certificate does not identify the best constants or the
weakest possible local hypothesis. A two-state deterministic
alternation between zero and one has zero price on every even
return and $|\Delta b|=2M$. Some uniform restriction on restoring
drift really is needed. These arguments do not supply a lower
bound on the probability of a prescribed busy bridge in ordinary,
or decide what happens when the duration is proportional to the
squared radius.
