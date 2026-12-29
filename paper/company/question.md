# One question after the fact

The lamp schedule matters even when we only price memory. Here is
a precise version of the bargain on page 13. All costs measure the
logarithm of the number of possible messages. The tests, code book,
preparation, schedule and common report are free. There is no bound
on how long the question takes to describe or answer. We need only
a finite probability space of histories for the first part.

## What is the order of play?

Agree on a deterministic record $f$ of the past. The reader can
inspect its design and the measure on histories. They name **one**
Boolean function $q$ of the history. They have yet to be told which
history occurred or which message resulted. The decoder can depend
on $q$. Its input is the message. The same $f$ has to serve for all
$q$. Computation of the message may already have finished when the
reader arrives.

Write $e$ for the least error in guessing the entire history from
$f$, and $d$ for the largest, over questions, of the least error in
answering that one question. Then

$$
                       e/2\le d\le e.
$$

A guess of the past gives an answer to every question. For the
other inequality work in each class of identical messages. Let its
total mass be $s$ and the largest individual mass $a$. Guessing the
most massive past loses $s-a$. Put the pasts, one at a time, on the
lighter side of a balance. A tie goes either way. The difference
starts at zero and never exceeds $a$, since an addition of size $w$
turns difference $z$ into $|z-w|$. Use the side as the answer to the
question. Any guess loses at least $(s-a)/2$. The classes are disjoint,
so these choices describe *one* question. Sum over the messages.

The factor two is attained with three equal masses in one class.
Take the six equal-weight returns on page 14, keeping only the bit
at attempt three. The two messages each collect three histories,
one with a row that opened and two without. Guessing the entire
past loses four out of six. Asking whether a row ever opened by
four loses two, the most any one question can cost on these messages.

This is a worst question chosen with the encoding in hand. An
average over a preassigned list of easy questions would ask something
else. No simultaneous guarantee about the successful histories for
different questions was required.

[one_question](../../site/studies/proofs/Inspection.v#L210) in Rocq
is the inequality for one class with natural weights. Clear a common
denominator for rational weights. For finitely many real weights
apply it to $\lfloor Nw_i\rfloor$, with bound $\lfloor Na\rfloor$.
One of the finitely many Boolean lists occurs for unbounded $N$.
Divide by $N$ and take that subsequence. The last step and the sum
over classes are on paper.

## What does a dark return cost to keep?

Use $A_h$ from page 11. The past is the sequence of sizes at every
attempt, including holds. The signed current of an unchanged size
is outside this question. The full record can be written with $n$
symbols chosen from $m+1$ possibilities. The next size board either
stays fixed or differs in one specified place.

**No losses.** A promise to answer any question without error
requires one message per history of positive mass. Set $k=w/4$.
Choose $k$ fixed top sites of each colour. Grow them in alternating
order. Erase them in alternating order. Each of the four permutations
is free. The middle row supplies every licence. The magnitude of the
score stays at most one and $H\le3w+w/2<5m/4$, since all the horizontal
bonds already agreed at the start and only the vertical bonds under
the chosen sites can add agreements. All the sizes come home after
$4k=w$ reversals. Take $M$ such circuits, with independent choices
of orders. The resulting histories all pass **every** schedule.
Consequently the cost in natural units is between

$$
4M\log(k!)=n\log m-O(n)
\quad\text{and}\quad n\log(m+1).
$$

**Some losses.** Now permit any fixed conditional error $\delta$
strictly between zero and one half per question.

* When $h=o(\sqrt w)$, a set of conditional mass tending to one
  has at least $\gamma n$ reversals for some $\gamma>0$. A specified
  size history with that many reversals has unconditioned mass at
  most $M^{-\gamma n}$. Its conditional mass is at most
  $\exp(I)M^{-\gamma n}$, with $I=o(n)$ by page 12. At least
  $1-2\delta-o(1)$ mass of these histories must be individually
  recoverable by a single decoder, by the inequality above. Each
  recovered one needs a different message. The log cost is still
  of order $n\log m$.
* When $h/(\sqrt w\log w)\to\infty$, put $\eta^2=E[K/n\mid A_h]$.
  By page 11, $\eta\to0$. Leave one common message for all histories
  having more than $\eta n$ reversals. Their conditional mass is at
  most $\eta$. For the others record $n$ yes/no flags and at most
  $\lfloor\eta n\rfloor$ addresses. The log cost is at most
  $\log(1+2^n m^{\lfloor\eta n\rfloor})=o(n\log m)$. Even an
  error allowance tending to zero at this particular rate suffices.

The second encoder can operate online, discarding its list on overflow.
The lower bound permits even an offline encoder with the complete path.
There is a large difference between a tiny error allowance and none
in the second regime. No claim here concerns the number of moves an
algorithm must simulate in order to obtain its message.

[Small integer check](../../experiments/question.py) ·
[The original challenge](../../PAPER-PLAN.md#a-parley-challenge)
