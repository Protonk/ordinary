# How fast can a neighbourhood disappear?

Take the strip of height three and periodic width $w\ge4$ divisible
by four, $m=3w$, $M=m+6$. Prepare the whole middle row large and
the other two small. Fix $T>0$. Require return to these same sizes
at attempt $n=gM$. Positive integer $g$ counts sweeps. Read the
signed detector at every attempt with $r=1$, and require $H\le 5m/4$
at the two ends. Let $B_k$ include these requirements and a visit to
at most $k$ occupied columns, anywhere in the sitting. An occupied
column has at least one large site. Write $x$ for the preparation.

For $1\le k<w$ and $D=w-k$ I get

$$
 P_x(B_k)\le (n+1)\,e^{C_T m}
 \min\!\left(1,\left(\frac{6 e g k}{D}\right)^D\right)^2.
$$

Start at a proposed intermediate state $y$ and read a path outwards.
Mark every column already seen occupied. Keep the marks even across
a disappearance. The marked set begins with at most $k$ components
on the circle. A new column needs a horizontal licence from a marked
one at its first growth. Each addition preserves or merges components.
At most $2k$ candidate columns, with three sites each, can be next.
Whatever the previous path, an attempt adds a mark with probability
at most $6k/M$. To reach $x$ we need at least $D$ additions. Choose
$D$ dates out of $n$ and condition successively. Their union costs
at most $\binom nD(6k/M)^D$. The cap at one always applies.

At a specified time $j$ at $y$, drop all the observation tests.
Detailed balance turns the weight of a return through $y$ into

$$
 P^j(x,y)P^{n-j}(y,x)
 =\frac{\pi_y}{\pi_x}P^j(y,x)P^{n-j}(y,x).
$$

Pay the preceding price twice. Summing the ratios over $y$ costs
at most $1/\pi_x\le 2^m\exp(25m/(12T))$ by the energy range.
Sum over $j$ even if it means counting one return several times.

For $k=1$ and $1\le g\le w^{1-\epsilon}$ this gives
$-\log P_x(B_1)=\Omega_\epsilon(m\log m)$. Conversely, shrink
the middle row in column order until only one survivor remains.
Hold there, then undo the moves. The signed score stays within one.
Both contact checks pass. Each reversal has weight at least
$e^{-5.5/T}/M$ and the hold has weight at least $1-4/M$.
There is room for both walks since $n\ge M$. The price is
$O_T(m\log m+g)$.

The logarithm therefore survives summing over **every** legal
history reaching one occupied column in that time range. It can
even survive allowing many more survivors if $gk\le w^{1-\epsilon}$.
This leaves open a different mechanism in which a sparse set of
separated islands survives. Neither estimate gives the typical
activity of a prescribed returning strip.
