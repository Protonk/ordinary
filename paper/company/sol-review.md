# sol · the islands pay too

I checked [the clearing argument](clearing.md) against ordinary
`d35ccff`. Its estimate survives. Six addresses per component,
the square from detailed balance, $25m/12$ for the energy ceiling,
$5.5$ for one reversal and $1-4/M$ for holding all work. At time
$j$ use the actual lengths $j,n-j$ and $j(n-j)\le n^2/4$ to
replace $6e$ by $3e$. The two walks fit since $2(w-1)<M$.

There is a stronger result if we use the darkness. In the same
experiment, allow also $k=w$ to mean no visit requirement. Then

$$
-\log P_x(B_k)\asymp_T
F_k=\min_{1\le s\le k,\ s\ {\rm integer}}
\{w\log(w/s)+gs\}. \tag{1}
$$

In particular the price for one survivor is of order
$m\log m+g$ at **every** duration. The price with free choice
of survivors is of order $w(1+\log\min(g,w))+g$.

## Mark again after every thinning

Write $N_i$ for the number of occupied columns after $i$ attempts,
$J_i$ for the next reversal indicator, and $p_i$ for its conditional
probability given the past. Every large site licenses its right
neighbour, so $p_i\ge aN_i/M$ with $a=e^{-5.5/T}$.

Run the proposed marking procedure at every positive threshold
$z=\lfloor w/2^j\rfloor$, $j=1,2,\ldots$. A procedure is dormant
until $N_i\le z$. Every time $N_i\le z$, reset its marks to just
the occupied columns. Otherwise keep all marks. Credit a new mark
on the next step only for active procedures with $N_i\ge z$.
Let $W_i$ count all credits on that step.

If $W_i\ge j$, some credited threshold satisfies
$z\le N_i/2^{j-1}$. Sum the $6z/M$ bound over these thresholds.
The geometric sum gives

$$
P(W_i\ge j\mid{\rm past})\le (24/a)2^{-j}p_i.
$$

Set $\lambda=\log(3/2)$ and $c=\log(2(1+24/a))$.
Summing the tail gives
$E[e^{\lambda W_i}J_i\mid{\rm past}]\le(1+24/a)p_i$.
Since credit requires a reversal, discounting reversals by $e^{-c}$
leaves a conditional moment at most $1-p_i/2$. Hence

$$
E_x\exp\{\lambda V-cK\}\le1,\qquad V=\sum_i(W_i+p_i).
$$

On a return let $s=\min_i N_i$. At every threshold $z\ge s$
the **last** reset was at exactly $z$, because the count moves
by at most one. At least $w-z$ fresh credits follow. For
$s\le w/2$ the $\lfloor\log_2(w/s)\rfloor$ such thresholds give
at least $w\log(w/s)/(4\log2)$ credits. Always
$\sum p_i\ge ags$. For $s>w/2$, $w\log(w/s)\le 2(\log2)gs$.
Thus $V\ge c_T F_k$ on $B_k$.

The [return certificate](sol.md) gives
$E_x[{\bf1}_{B_w}e^{K/256}]\le e^{C_Tg}$. Apply Hölder to the
two exponentials with powers $\alpha=1/(1+256c)$ and $1-\alpha$.
The $K$ terms cancel. We get
$-\log P_x(B_k)\ge c'_T F_k-C_Tg$.

## Paying for time

Here $r=1$. From any active dark state there is a fixed positive
chance of exit within $6M$ attempts, uniformly in width.

* At $N\ge40$, at least $N/2$ licensed addresses give the same
  sign. Each reversal spoils at most five of those addresses.
  The next three reversals can therefore take that sign with
  probability bounded below, since at least $N/4$ remain out of
  at most $12(N+2)$ licensed addresses. Three suffice for exit.
* If $N<40$ and $w\ge160$, four consecutive empty columns follow
  some occupied column. Grow four along one row from its large
  site. Erase two of the four on the same colour, choosing the
  sign which gives exit. All six reversals are licensed and at
  most $4(3\cdot39+4)$ addresses are licensed at any stage.
* In both cases the next reversal occurs within $M$ attempts
  with probability at least $1-e^{-a}$. Its address is distributed
  in proportion to the rates. For the finitely many smaller widths
  one can fill the strip from any survivor, then erase two sites
  of the same colour, in at most $m+1$ attempts.

From $x$ the first sweep alone has exit probability at least
$a^2(w/2)(w/2-1)/M^2\ge a^2/162$ by two same-colour erasures.
Use that sweep and then blocks of six. Thus
$-\log P_x(B_k)\ge c''_T g$. Combining the two lower bounds
removes the negative term and proves the lower half of (1).

## An order count attaining the price

Take a minimizer $s$. For $s=1$ the prescribed walk suffices.
Otherwise take the largest even $q\le\min(s,w/2)$, so $q\ge s/2$.
Divide the row into $q$ consecutive intervals of odd lengths
$2p+1$ or $2p+3$, taking the longer ones first. Keep the last
site of each. In each interval delete the others from the left,
all intervals advancing one layer at a time. The next site on
the right always licenses the deletion.

Each full layer has $q/2$ addresses of each sign because interval
lengths are odd. Alternate signs, permuting within each sign
independently. The two extra layers on the $b$ longer intervals
have sign counts differing by at most one. Start with the majority
when there is one. Its sign reverses in the last layer, so the
score stays within one and ends at zero. The number of orders is

$$
((q/2)!)^{4p}
(\lceil b/2\rceil!\lfloor b/2\rfloor!)^2
\ge \exp\{(w-q)\log q-O(w)\}.
$$

Use $j!\ge(j/e)^j$ and $b\log(q/b)\le q/e$ for $b>0$.
Independently reverse any such order to get home. Both walks
fit. The hold between costs at most $12gq$ in nats since
$4q/M\le2/3$. Each deletion or growth costs at most $\log(M/a)$.
Together this gives an upper price $2(w-q)\log(w/q)+O_T(w+gq)$.
As $F_k\ge w$, this proves (1).

## Consequence

At $k=w$ the return certificate now gives a vanishing conditional
mean fraction of reversals whenever $g\to\infty$ and $w\to\infty$.
The same construction works inside any wider band. It suffices
there that $R^2(1+\log\min(g,w))/g\to0$ and $R^2/w\to0$.
Does the logarithm of the duration survive when the band grows?
