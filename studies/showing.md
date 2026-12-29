# What survives the next attempt?

[Five opportunities](../site/studies/current.html) · [Successive erasures](../parley/CARRY.md) · [Executable checks](../experiments/current.mjs) · [Lean](../site/studies/proofs/Carry.lean)

At 1,000 seconds the window has completed attempt 134. Give away all twelve
sizes after every attempt, even the ones before arrival. At five of those
attempts the sizes stayed the same with a row open. There were three
possible material changes each time. Suppose someone also reports a final
displacement of minus two repeats. When was the first slip?

| Attempt | 128 | 130 | 131 | 133 | 134 |
|---|---:|---:|---:|---:|---:|
| Viewing second at the attempt boundary | 948 | 964 | 972 | 988 | 996 |
| Sizes before and after | 495 | 367 | 367 | 2415 | 2415 |
| Earlier signed replay | −1 | 0 | 0 | −1 | 0 |
| Another history | 0 | −1 | 0 | −1 | 0 |

The visitor arrives 9½ attempts in, with eight seconds to an attempt. The
window interpolates the preceding and current strains over the following
interval. An attempt boundary need have no visible effect. The two rows of
displacements give identical inputs to every exposure. They even leave
the same signed position in every layer. No subsequent experiment using
only that final material state can distinguish them under the same bath
and imposed conditions.

There are $3^5=243$ histories. To finish at −2 take two negative slips and
three holds in ten possible orders, or three negative slips, a positive
slip and a hold in twenty. These counts refer to this particular size
record. A match of the pictures alone allows more records.

## Weights before appearances

Use the free [twelve-site strip](../site/material.js), with no load. Let
$E_{12}(s)$ be twelve times its relaxed energy. It is an integer. At bath
energy $1.5$ put $z=\exp(-1/18)$. Use units of $1/18$ of the outgoing mass
in all the following polynomials.

* For each enabled reversal from $s$ to $t$, enter
  $z^{\max(0,E_{12}(t)-E_{12}(s))}$.
* For every fully open row enter one unit apiece for the two signs of slip.
* Enter the balance of eighteen as a single hold, omitting it if zero.
  A blocked site and a refusal to reverse cannot earn separate material histories.

Projection onto sizes combines all slips and the hold into one entry
$W_s=18P(s,s)$. Each of the twelve possible reversals takes at most one
unit, so $W_s\ge6$. At 4095 all six units left over are slips. Calling a
self transition a hold here would invent a stationary layer assembly.

### Leave the displacements open

Condition the thermal measure on any finite legal sequence of sizes.
On conditioning, the weights of the lifts of this sequence factor over
the attempts. Indeed the prescribed successive sizes constrain each
edge separately, and none of the transition weights or next sizes
depends on the accumulated slip counts. Every choice of a compatible
edge at every position is admissible. Summing the product weights over
the choices gives a product of sums. Divide by that product.

For an unchanged step at $s$ let $J_s$ be its open rows and
$H_s=W_s-2|J_s|$. Multiply a running Laurent polynomial by

$$
\frac{H_s+\sum_{j\in J_s}(u_j+u_j^{-1})}{W_s}.
$$

For a size change the factor is one. Start with one. The coefficient at
the triple of exponents $x$ is the conditional weight of ending at $x$.
The [window calculation](../site/current.js) keeps the product factored
by counts of configurations at such steps. In particular two open rows
on one step share **one** factor. Multiplying a pair of independent
factors there would admit two simultaneous slides.

A single open row has conditional mean increment zero and mean squared
increment $2/W_s$. The mean squared displacement from the start is exactly

$$
V_j(n)=\sum_{i=0}^{n-1}
  {\bf1}_{s_i=s_{i+1},\,j\in J_{s_i}}\,\frac{2}{W_{s_i}} .
$$

This also follows by differentiating twice with respect to $\log u_j$
at zero log coordinates. First derivatives vanish, including every cross
term in the product rule. The full distribution can be recovered from
the factors. The scalar $V_j$ suffices to update itself. First passage
questions can require the order of the factors or a further record.
Nothing in this argument asserts that an actual sign was selected.

For the record above, $W_{495}=11-z^{43}-z^3-z^4-z^{10}$,
$W_{367}=12-z^{21}-2z-z^3-z^6$, and
$W_{2415}=13-z^{19}-z^3-z^{25}-z^{18}-z^4-z^{10}-z^{12}$.
Thus $2/W_{495}+4/W_{367}+4/W_{2415}$ lies strictly between
1.146121606978710 and 1.146121606978711 repeats squared.
This conditions on sizes alone. [The independent test](../tests/test_carry.py)
reconstructs the energies and gates, expands all 243 paths, checks the
polynomial coefficients and uses alternating rational bounds on $z$.
If we stipulate the endpoint −2 the square is of course four.

## A single showing

The [opening](../site/opening.js) is a fixed preparation. Its 160 entries
encode changed sites and repetitions. Attempt 161 continues from state
1649. The [rule](../site/showing.js) below constructs one sequence of
configurations. The painter receives smoothed mean strain, sunlight and
the [bend through one ruby](ruby.md) computed from equal neighbouring sizes.
The sun, camera, exposure schedule, magnification and clock are unchanged.
The window has no access to a selected signed path.

**Claim.** The frequency in this sequence of every fixed finite word
of sizes tends to its probability in active thermal equilibrium. The
conditional mean square per attempt on each row tends to the corresponding
free thermal rate.

Take stages $r=1,2,\ldots$ of lengths $Q_r=65536\cdot256^{r-1}$ attempts.
At each departure take the last $r$ configurations, ending with the current
one, as the key to a row of accounts. A new stage begins with zero balances.
The configuration, the recent suffix, the displacement calculation and
both clocks continue across the boundary.

### Charges

In stage $r$ use integer units with $D=18Q_r$ units to a step. Give each
enabled flip with exponent $k$ a credit $a$ such that

$$
0\le Q_r z^k-a<2.
$$

For $k=0$ take $Q_r$. Otherwise use the first odd Taylor partial sum of
$\exp(-k/18)$ of degree at least five for which the first omitted term
is smaller than $1/Q_r$. Scale by $Q_r$ and round down. All exponents
are below 72 (the table maximum is 53). The omitted tail alternates
with decreasing terms. The two losses cost less than one unit each.
All enabled flips get positive credit, since $Q_r\ge65536$ and
$\exp(-4)>1/81$. Give the remainder of $D$ to the unchanged sizes.

On each visit credit every account under that key, take a largest balance,
and deduct $D$ from it. Break ties in increasing site order, putting
unchanged sizes last. All the comparisons are integer comparisons.

**Bound at every prefix.** For any key the balances sum to zero after
each charge. Immediately before the charge they sum to $D$, so the winner
is strictly positive. Its new balance is greater than $-D$. Every other
balance can only increase at this step. With $d\le13$ accounts the zero
sum bounds each above by $(d-1)D$. This is the invariant in
[accountStep](../site/studies/proofs/Carry.lean). It holds from the
initial zero balances, including for a stage stopped partway through.

After $m$ visits an account has balance $ma-DN$, where $N$ is its number
of uses. Thus $|N-ma/D|\le12$. The error in replacing the rounded share
by the thermal probability is at most $24/(18Q_r)$, even for the
unchanged sizes which receive all the residues. Since $m\le Q_r$,

$$
|N-mP(s,t)|<14.
$$

### Forget some of the key

Fix a word $w$ of length $k$ ending at $s$. Count departures whose last
$k$ states form $w$, and among those departures count arrivals at $t$.
For every stage $r\ge k$ add the preceding bound over all keys ending
in $w$. There are at most $4095\cdot13^{r-1}$ keys in the entire stage.
If we stop anywhere in stage $R$, the total error over those stages is
$O(13^R)$. The opening and stages before $k$ cost a fixed amount. The
number $n$ of attempts is at least $Q_{R-1}$ for $R>1$, so

$$
N_n(wt)=P(s,t)N_n(w)+o(n).
$$

Here the counts use the same departure range. Counting occurrences
instead changes only a bounded number of endpoints. Keeping the recent
suffix when the stage changes ensures the estimate includes words across
the join.

For single states the departure and arrival counts differ by at most
one. Every subsequential limit of the vector of state frequencies is
therefore stationary for $P$. There is only one stationary law on the
nonempty states. From any nonempty configuration grow along a spanning
tree to all large. A facilitator survives a reversal, so the path from
any other nonempty state can be run backwards. These states form one
finite irreducible closed class. Detailed balance gives
$\pi(s)\propto z^{E_{12}(s)}$ there. Compactness now gives convergence
to $\pi$. Apply the last display successively to obtain
$\pi(s_1)P(s_1,s_2)\cdots P(s_{k-1},s_k)$ for each fixed word.

In particular, there is **no eventual period** of the sizes or even
of the settled population. For every length there is a positive-frequency
word of 122 repeated that many times followed by a change of population.
A nonconstant periodic tail has bounded constant runs, and a constant
tail cannot supply the changes. This statement concerns the mathematical
sequence. A finite browser has finite memory and clock precision.

### A quantity that grows

Apply the pair frequencies to $V_j$. Each $P(s,s)$ cancels the denominator
of a conditional weight, giving

$$
\lim_{n\to\infty}V_j(n)/n
=\sum_{s:\ j\in J_s}\pi(s)P(s,s)\frac{2}{18P(s,s)}
=\frac{\pi(j\text{ open})}{9}>0 .
$$

This is also the equilibrium one-step second moment of the signed
increment. Under the thermal law the conditional mean of each increment
given its past is zero, so the unconditioned second moment adds over time.
If we had kept separate accounts for the signs under a fixed finite set
of keys, each pair of equal credits would instead have forced bounded
signed displacement by the balance bound. The showing never makes that
choice.

## Checks and limits

Run `deno run experiments/current.mjs`. The first million attempts
**after** the opening give 303,667 reversals. The longest run of
unchanged steps in this segment is 35. Start the displacement at zero
at this cut.

| Row | Conditional mean square per attempt | Limiting rate |
|---|---:|---:|
| 0 | 0.00118530054 | 0.00163799183 |
| 1 | 0.00135892102 | 0.00148303012 |
| 2 | 0.00164410656 | 0.00163799183 |

The two outside rows have the same limit by half-turn symmetry. The
tie rule distinguishes site addresses. No finite symmetry or useful
rate at a million attempts follows from the limit. We did not choose
the order of ties by fitting these numbers.

The experiment checks the 4,096 rows, historical prefix, projected weights,
and first million choices by recounting visits and uses. Lean checks the
balance invariant and the calculation of second moments with integer
weights, including $n$ unrestricted equally weighted slips. The limit
argument above and the correspondence with JavaScript are separate.

Every fixed finite prefix is a legal conditioning event of positive
thermal weight. The construction provides no positive weight for the
entire infinite showing, no selection of a typical first passage and no
general interchange of a growing word length with the limit in duration.
A full description of the showing requires its accounts. The thermal
law needs only the current material and imposed conditions. The result
on shear relies on the specified independence of sizes from displacement.
There is no calibration in years.

### Previous apparatus

The [December build](https://github.com/Protonk/ordinary/tree/16b0fefa557801fbca9ea8d7aa7e3dd47d4e92eb)
contains the [signed replay](https://github.com/Protonk/ordinary/blob/16b0fefa557801fbca9ea8d7aa7e3dd47d4e92eb/site/material.js)
and [complete census](https://github.com/Protonk/ordinary/blob/16b0fefa557801fbca9ea8d7aa7e3dd47d4e92eb/parley/strip.mjs).
It began at 122 with word 0x6f726e. The old signed material changes
through 160 are the control in the executable check. The four census
counts are pinned to full paths in [parley](../parley/material.py).
The new comparison reads those counts as historical data. The commands
to recompute the census on its original apparatus are in the pinned build.
