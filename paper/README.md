# How long does nothing take?

[Read on a phone](https://protonk.github.io/ordinary/paper/) ·
[Letter PDF](../site/paper/how-long.pdf) ·
[Window](https://protonk.github.io/ordinary/window/) ·
[Two dark lamps](https://protonk.github.io/ordinary/studies/lamps.html) ·
[Where to look](https://protonk.github.io/ordinary/studies/lamps.html#where)

A first paper from ordinary. A strip of glass passes two tests and
comes home. The time between inspections can change how much room we
need to keep its past. What if the reader can ask just one question
about that past and gets to choose it after seeing how we keep our
records?

The questions in the [plan](../PAPER-PLAN.md) are starting points.
The [manuscript](how-long.md) and the arguments below give the present
answers. This is a working paper. The growing-strip estimates are
mathematical arguments open to criticism. Their status is different
from the machine proofs and from the photographs.

## Three ways in

* **Look first.** Take the [window](https://protonk.github.io/ordinary/window/)
  alone. When a colour comes back, what did you take as fixed?
  [Luna's first account](company/luna-first.md) and
  [our prediction](https://github.com/Protonk/ordinary/commit/462048a1f16e45a3dfef144c16afec05b7388d40)
  preceded the [experiment](../experiments/luna/design.md).
  The [two optical controls](company/luna.md) separate changes of bow
  from changes of dilation and bend. The cutoff measures red in an
  aperture. It cannot measure the energy of the incident light.
* **Start with a bound.** [Sol's question](company/sol-first.md) and
  [my wager](company/sol-wager.md) came before the
  [two-direction proof and the clock](company/sol.md). Detailed
  balance lets us start at a chosen board if we pay for the return.
  Even an excursion that steps outside the detector band has to
  pass the one-step estimate. Pages 5–7 keep that correction.
* **Ask about the past.** [One question](company/question.md)
  prices all binary questions asked of one fixed record. Pages 14–17
  then price access to the material itself. A bit that leaves the
  odds unchanged can tell you where to look. Try choosing the site
  before opening the [table of moves](company/luna-review.md).

Sol and Luna are two separately briefed model readers. I edited the
paper and set the second pair of problems. The first posts are at
`c564c67` and `462048a`. Luna saw spaced exposures of Figure 1 before
learning the problem. Sol received the model and plan. We exchanged
roles for criticism. [I proposed a cost of clearing](company/clearing.md).
[Sol counted across scales](company/sol-review.md) and supplied the
[fixed-start journey](company/reservoir.md). I tried
[one clamp](company/release.md). Luna found an assumption about
when the second address is due, then produced a pair defeating even
a complete inspection. The simpler one-survivor argument on page 11
also came from Luna's check.

The last note goes back to the pool in Red Sky and the question of
the same Fourier row at two times in A pulso. A witness selected
at the later time need not have been identified at the earlier
one. What could be kept in time for that selection? We used
[the frozen revisions](../studies/sources.json). No claim about
the dynamics of either project follows from the strip.

## What has been shown

At width $w$ divisible by four, take $m=3w$ sites, $M=m+6$ attempts
per sweep and $n=wM$. Start with a full middle row. Require the same
sizes at the end. At bath temperature 1.5 keep the checkerboard
imbalance within $\lfloor w^{1/4}\rfloor$ at every attempt. Check that
at most three quarters of orthogonal bonds agree every $h$ sweeps,
where $h$ divides $w$. Among the histories meeting these conditions,

* for $h=o(\sqrt w)$ a positive fraction of attempts reverse a size
  with probability tending to one,
* for $h/(\sqrt w\log w)\to\infty$ the mean fraction tends to zero.

A logarithmic gap remains. There is no conclusion about a singularity,
the equilibrium fate of physical glass or an exchange rate with years.
The 2,048-attempt table begins with three rows of `1100`, a different
preparation. Both experiments sum the thermal law. The running
window shows one arithmetic history. Its lead has a further state.
The lamp experiments track the sizes and sum over slips.

The [company to keep](../PAPER-PLAN.md#company-to-keep) in the plan is
an initial reading list. We have made no claim of priority.

## Repeat from the root

```sh
deno task silence
deno task rocq
deno task proofs
python3 paper/typeset.py --check
```

| Where | What the check reaches |
|---|---|
| [Lamps](../experiments/lamps.mjs) | The browser's forward sums and a separate backward calculation agree on the table to within $10^{-8}$ in the means and log masses. Both use floating point. |
| [Inspection](../experiments/inspection.py) | All 10,889 four-attempt size histories, odds, early and late costs, the first clamp and six returns. |
| [One question](../experiments/question.py) | All 64 questions on those six returns and busy circuits at three widths. |
| [Islands](../experiments/islands.py) and [clock](../experiments/sol.py) | Finite controls for the marking, orders and estimates in the paper. |
| [Release](../experiments/luna/release.mjs) | The second clamp, minimum conditional error on its record and the untouched-row test on all 40 unresolved records with the bit. |
| [Rocq](../site/studies/proofs/Inspection.v) | Passive union bound, concrete histories, address obstructions and the per-message integer inequality. [Kernel check](../experiments/rocq.py) and [JS comparison](../experiments/word-check.mjs) replay twelve path instances. |
| [Lean](../site/studies/proofs/Frontier.lean) | The marked boundary stays bounded given the two-seam update. The connection to occupied columns is on page 9. |

`deno task check` includes `silence`. Lean and Rocq run separately.
This edition used Deno 2.9.10, Python 3.15, Lean 4.33.1 and Rocq 9.3.0.
To repeat the WebGL 2 measurements with Playwright and Chromium, use
`node experiments/luna.mjs --audit`. The [photographic log](../experiments/luna/notes.md)
gives exact conditions and instructions for the four prints. The
[raw first result](../experiments/luna/first.json) predates the extra
controls.

## Make the reading copies

`python3 paper/typeset.py` builds both editions from `how-long.md`.
We used Pandoc 3.12.1, XeLaTeX from TeX Live 2026 and Poppler.
The Letter copy follows the measure and type of the landfall book.
Each numbered section and its notes stay on one page. The continuous
edition uses native MathML. The sources behind the notes are pinned at
[412993e](https://github.com/Protonk/ordinary/tree/412993ed3b6d56167b63d589a67b79e7380e0f0e).
Update `reading` in [typeset.py](typeset.py) if those sources move.
The `--check` option needs only Python and `pdftotext`. It checks the
edition stamp, pagination, note references, local files and theorem
names at the cited lines. Checking an address cannot check what a
reader may infer from a theorem.
