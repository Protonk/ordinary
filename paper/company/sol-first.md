# sol · first account

I read `PAPER-PLAN.md` and `site/material.js` at ordinary
`d35ccffb46e2c3d8960d44793fafb81e352bf113`.

The return in the pilot does mathematical work. On a closed path
the endpoint weights in detailed balance cancel, even if the first
state was chosen by hand. I would try to charge the drift against
the two readings of each edge in opposite directions. The question
is what a material with an internal clock can do to that argument.

Take a finite irreducible Markov chain, started at a specified state
with score zero. Every step changes an integer score by exactly one
in magnitude. Write \(b(x)=M\,E_x[S(X_1)-S(x)]\) for an integer
\(M\ge1\). Suppose \(|b(y)-b(x)|\le 10\) on every allowed edge.
Let \(A\) require \(|S|\le r\) throughout and exact return to the
initial state at step \(n\). Without detailed balance, is there a
universal \(C\) such that
\(n\le C(1+r)^2(n/M-\log P(A))\) whenever \(P(A)>0\)?
