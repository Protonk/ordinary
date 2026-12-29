# ordinary

> Puddle or crystal, and how would we know the difference?

[![A corner of stained glass and light on the sill](site/lead-opening.jpg)](https://protonk.github.io/ordinary/)

[ordinary](https://protonk.github.io/ordinary/) · [Full view](https://protonk.github.io/ordinary/window/) ·
[Proof](https://protonk.github.io/ordinary/proof/) · [Library](https://protonk.github.io/ordinary/library/) ·
[First sitting](https://protonk.github.io/ordinary/studies/) ·
[Light](https://protonk.github.io/ordinary/studies/meter.html) ·
[Material](https://protonk.github.io/ordinary/studies/strip.html) ·
[Two histories](https://protonk.github.io/ordinary/studies/histories.html) ·
[The fifth site](https://protonk.github.io/ordinary/studies/ruby.html)

The light takes 48 seconds to come round again. The glass keeps going.
Watch the patch of red at the joint in the sill. The [camera](site/sill.js)
keeps to the lower right corner in both portrait and landscape.

## [How long does nothing take?](https://protonk.github.io/ordinary/paper/)

Both lamps stayed dark. All twelve sizes came home. How often did you look?
Try [the lamps](https://protonk.github.io/ordinary/studies/lamps.html)
before reading the [paper](site/paper/how-long.pdf). Give yourself one
site to inspect and try to beat the reader who gets all twelve a moment later.

The [working notes and checks](paper/) separate the two first accounts,
the growing-strip arguments and the finite experiments. Run
`deno task silence` to reproduce the numbers, `deno task rocq` for the
inspection proofs and `deno task proofs` for Lean.

## [The missing fourth move](studies/fossil.md)

[Make, keep and read an impression](https://protonk.github.io/ordinary/studies/fossil.html).
When 8 goes home, 11 loses the opportunity to follow. Keep the exterior
quiet or hold it fixed. Widen two strips and compare the cost of that quiet.
The photographic test uses the existing Figure 1 and a held-lead control.

Run `deno task fossil` for the forward and backward calculations,
`deno task parley --proof parley/examples/fossil.lisp` for the return
and `deno task proofs` for the Lean checks. The [notes](studies/fossil.md)
separate the finite proofs, width arguments and photographs.

## [A little give](studies/lead.md)

The lead beside the ruby with two bubbles can move. Every attempt gives
its mounting a chance to settle, even when all twelve sizes stay put.
The strip supplies the sizes. The mounting carries its own position forward
and does not yet change the cost of a flip in the running strip.
[Hold the lead still](https://protonk.github.io/ordinary/studies/held-lead.html)
for the previous experiment.

[Compare two visits](https://protonk.github.io/ordinary/studies/lead.html)
48 seconds apart. For the exact return, run `deno run experiments/lead.mjs`.
For the cost of forgetting a past, try
`deno task parley --proof parley/examples/mounting.lisp`.
`python3 experiments/mounting.py` prices the changes if the lead gets a say.

## [When the ruby does nothing](studies/ruby.md)

In the held-lead study the ruby with two bubbles can bend the light a little as the
number of equal neighbours changes. From 540 to 588 seconds the bend stays
exactly zero. Seven photographs admit 792 starting arrangements with the
[fixed ruby](https://protonk.github.io/ordinary/studies/fixed-ruby.html),
four with the responsive one. [Try the same pictures with both
instruments](https://protonk.github.io/ordinary/studies/ruby.html#quiet)
or run `deno run experiments/ruby.mjs`.

## [Five opportunities](site/studies/current.html)

At 1,000 viewing seconds, 243 material histories agree on every one of the
twelve sizes at every attempt. Give away the final position of −2 repeats
and thirty histories remain. [Inspect the five opportunities](http://127.0.0.1:8010/studies/current.html)
with the local server below, or run `deno run experiments/current.mjs`.

The [showing](site/showing.js) continues the first 160 attempts by accounting
for the weights of possible next sizes. It leaves the slips unresolved.
Every fixed finite word of configurations has its thermal equilibrium
frequency in the limit. The sizes never settle into a loop. The
[proof and million-attempt comparison](studies/showing.md) explain why
the limiting law can still be a poor description of a particular sitting.

Try `deno task parley --proof parley/examples/carry.lisp`.
The [successive erasures](parley/CARRY.md) test checks whether each calculation
can use just the new input and what survived the previous one.

## [Can I give you back your ruler?](parley/RULERS.md)

Leave one mark just before each opportunity to move. With all five marks
in hand you can answer any question about the fraction below a label.
Putting one more mark on the ruler can still cost three bits.
Try `deno task parley parley/examples/updating.lisp` or
[four rulers that agree at √2](parley/examples/rulers.lisp).

## [How many places may I forget?](parley/PRECISION.md)

Subtract one and tell me the first nonzero decimal digit. Our two numbers
differ at seven significant binary digits, coincide at eight and separate
again at nine. It takes ten to get both digits right by subtraction from storage.
Run `deno task parley parley/examples/precision.lisp`
to price both promises on the walk and on the window's five opportunities.
The [mantissa experiment](parley/examples/mantissa.lisp) withholds sign and decade.

## [Histories for futures](parley/FUTURES.md)

Try the [one-bit desk](site/studies/parley.html) at `/studies/parley.html` on the local server, or run `deno task parley parley/examples/futures.lisp`. Let the glass return home. With one bit left, which questions can you still answer on which histories? Each negotiation produces a code, an exact price and, if necessary, alternative promises.

### [What may I forget?](parley/README.md)

Run `deno task parley --proof parley/examples/optical.lisp` to compare two ways of admitting a six-move return from 122. Fix the two counts for dilation and bend and eight histories qualify. They also agree on both sites that move the lead. A one-bit detector of first order needs three sites without a clock. Fix the row and bond counts too and four histories qualify. Two sites suffice. The [earlier study](parley/examples/reunion.lisp) also tries strain alone.

## [The first mathematical expedition](https://protonk.github.io/ordinary/studies/expedition.html)

On an active 16 × 3 strip at thermal equilibrium with bath energy 1.5, a
million attempts give **at least 54,000 reversals and no slip with probability
above 99.48%**. A strain meter and a crossing counter can tell very different
stories. [Check both inequalities](https://protonk.github.io/ordinary/studies/matter.html#million-run)
or run `deno run experiments/matter-cert.mjs` and `python3 experiments/activity.py`.

The first definition of flow depends on freezing the sizes. Let the sizes
keep changing and every finite active strip sustains shear under a small
load. In equilibrium at fixed height, the waits for an open row, a slide
and the original order threshold all grow exponentially with width. Both
the gate for a collective slip and the optical insensitivity to shear are
model choices. No result here dates a real piece of glass.

| Experiment | Result | Reproduce under `experiments/` |
| --- | --- | --- |
| [Six moves home](site/studies/returns.html) | Exactly four histories per return despite all gate readings, bond counts, row totals and reunion. [Astra Dot’s pair](site/studies/returns.html#astra) gives a second construction from 122. | `returns.mjs` |
| [Where did the change happen?](site/studies/width.html) | Eight downhill moves give 40,320 histories, 576 with two bins, one with individual sites. A separate size law gives p log₂ b + O(1) for both typical log multiplicity and conditional entropy per attempt. | `width.mjs` |
| [The neighbour’s turn](site/studies/crossing.html) | One section reading restores all net currents given the two occupancy endpoints. Even identical unwrapped returns can hide exponentially many paths. | `crossing.mjs` |
| [The cost of waiting](site/studies/clock.html) | A small table of inequalities certifies first-hit order probabilities after a trillion attempts. | `clock.mjs`, `certificate.py` |
| [A weak spring](site/studies/matter.html) | The cost of detecting stiffness λ in bath units scales as λ⁻²ᐟ³ with a pull and λ⁻¹ passively. Order at entry is much less persistent than at a random sighting. | `matter.mjs`, `matter-cert.mjs`, `activity.py` |
| [Two diamonds](site/studies/roses.html) | The gap on the sill between ideal rays from two marks at equal height is independent of the incident slopes. | `sill.mjs` and **Read the nine photographs** |
| [The second rose](site/studies/roses.html#second-rose) | In the wider view, two identified points and three nominal courses suffice in the ideal geometry. | `roses.mjs` |
| [Reading room](site/studies/reading.html) | One exact forecast announced in advance can cost m bits of streaming memory after 8m attempts. | `reading.mjs` |

[Interruptions and independent checks](studies/expedition.md) ·
[Furnace prediction before opening the figures](studies/reading-prediction.md)

## A first sitting

The [earlier composition](https://github.com/Protonk/ordinary/tree/1477022a5f302eed905fc26e0ad69114568ae45a)
and its instruments are preserved together. The live studies now use the sill.

A fresh AI observer watching the first build (0245354)
kept coming back to the red centre on the floor. It seemed to go round
the same corner twice. The corner was the reference. We asked whether
the centre returned to the same place throughout the circuit.

In two runs of the light the ideal central ray retraced its path. The
red centroid in the pictures missed by as much as 0.12 pixel at 640 × 400.
Holding the glass still removed the discrepancy. The lower blue eye
crossed the same nominal joint about 2.7 stone units away on its second
outward trip. [Account](site/studies/index.html) · [Earlier measurement](https://github.com/Protonk/ordinary/blob/1477022a5f302eed905fc26e0ad69114568ae45a/studies/meter.js)

## A small counterexample

The [strip](site/material.js) is a deliberately small thermal model of
mismatch after cooling. A large neighbour can make a reversal possible.
Three dilatable rows can carry plastic slip. Count a row as mobile if
its signed displacement has unbounded variance under a continuation
with sizes frozen. Test period-two order separately by matching ten
of twelve sites to a checkerboard in either phase. These finite tests
can both pass, both fail or lapse. They do not predict the fate of a
real window.

| Hidden states from the same preparation | First capacity for flow | First order | Large-site counts |
| --- | ---: | ---: | --- |
| 122 → 250 → 762 → 730 | 1 | 3 | 5, 6, 7, 6 |
| 122 → 634 → 762 → 730 | 2 | 1 | 5, 6, 7, 6 |

The free strain depends only on the count. The original measuring plate gets
that strain and the incident light. All four pictures match pixel for pixel.
The histories even rejoin. Sample site 7 after the first attempt and carry
that one bit out. With just this pair promised, it tells which came first.
The responsive ruby can distinguish the two routes. [Astra Dot’s six
moves](site/studies/returns.html#astra) keep the bend identical too.

Admit all 1,369 three-step spin histories from 122 and 223 fit the film.
The [observer’s desk](site/studies/histories.html) computes the survivors
at each delivery and proves a minimum for fixed-site readings on these
two trials. The [window](site/light.js) shows one size history. Its
[displacement calculation](site/current.js) retains the thermal weights
of the material histories compatible with those sizes.

## Repeat

Serve the static directory from the repository root with Python 3.

```sh
python3 -m http.server 8010 --bind 127.0.0.1 --directory site
```

Open [the front page](http://127.0.0.1:8010/) or [the full view](http://127.0.0.1:8010/window/) in a WebGL 2 browser.
The [studies](http://127.0.0.1:8010/studies/) have their own address.
The opening still is available without WebGL. No package install or
build step is needed. To stage a static deployment, `deno task build`
copies the site to `dist/` for the hosting manifest.

Run all the numerical checks with Deno 2 and Python 3.10 or later.
Run the Lean files with the pinned Lean 4 toolchain and its standard library.

```sh
deno task check
deno task proofs
# The original strip alone also runs under Node 24
node experiments/check.mjs
```

The [original experiment](experiments/check.mjs) checks all 4,096 states,
reverse transitions, the heat ledger, the returning excursion, the
opposite orders, delayed reports, minimal probes, the repeating light,
the earlier blue crossings and the first 160 attempts from the visitor’s seat.
The [sill experiment](experiments/sill.mjs) checks the two viewing clocks,
the crop, the projected diamonds and the recovery of strain from the ideal rays.
To check the actual photographs, use **Measure two passages** in
[Light](http://127.0.0.1:8010/studies/meter.html).
Expected differing-pixel counts are 0, 0, 0, 0. Centroids can vary
with the graphics implementation.

The [Lean files](site/studies/proofs) verify legal return words, indistinguishability,
late queries, section accounting, the bound on each size account, the squared
displacement update, separation of the forecast recurrence and
recovery from partial observations in the local exchange experiment. The general
statistical proofs are in the linked studies.

`deno task optical` runs the returns part of `deno task proofs` on its own.
The [comparison](experiments/optical.mjs) checks the Lean and JavaScript readings,
order test, two triggers, gates, mounting neighbours and enabled flips on all
4,096 configurations, then compares the admitted paths with Parley and
the exact mounting positions on eight short trips. The comparison is executable. The
proofs about those paths use the definitions in [Returns](site/studies/proofs/Returns.lean).

Figure 1, the full window and the ruby study take eight visible seconds per model attempt.
The earlier optical studies keep one attempt per second. Both clocks start 9½ attempts in
and repeat the same 48 seconds of sunlight. The window shows one sixth of
the change from the opening strain on the measuring plate. Physical time
is uncalibrated.

The [pane and limestone](experiments/maps.py) use listed waves, compass arcs
and individual bubbles. The plain pane uses the same pattern and palette.
Run `python3 experiments/maps.py` to rebuild all three tiles or add
`--check` to compare bytes without writing. This bake used NumPy 2.3.5 and
Pillow 12.3.0. Floating-point libraries and JPEG encoders can change the bytes.
The [previous tiles and their instruments](https://github.com/Protonk/ordinary/tree/438126cce9201156ca27e8228154afa8c49fb458/site)
are preserved together.

At [Two diamonds](http://127.0.0.1:8010/studies/roses.html), read the nine
photographs, then switch **Worked glass** and **Worn stone** independently.
Keep an eye on the reading at 21½ seconds. The controls leave the material
history, the sun and the camera alone.

## Four starting points

[Before reading Firline](studies/firline.md) ·
[What came across](https://protonk.github.io/ordinary/studies/sources.html) ·
[Source lock](studies/sources.json)

Run `python3 studies/fetch.py .sources` for detached checkouts at
these Git committer dates. The helper also accepts local repositories
in table order after `--local`. It checks existing copies without
switching them.

| Work | Commit | Date and offset |
| --- | --- | --- |
| Red Sky | [`9e39e76cb5a2236e63e54fc7ac1a9d32a1e836e0`](https://github.com/Protonk/redsky/tree/9e39e76cb5a2236e63e54fc7ac1a9d32a1e836e0) | 2026-12-28T12:51:07-08:00 |
| A pulso | [`a64a2026d81fac5094cf82469eb2f7eabf45f64c`](https://github.com/Protonk/a-pulso/tree/a64a2026d81fac5094cf82469eb2f7eabf45f64c) | 2026-12-28T13:02:24-08:00 |
| Widdershins | [`82939e6ed4f86fb5c4df3985f94eec694b41100f`](https://github.com/Protonk/widdershins/tree/82939e6ed4f86fb5c4df3985f94eec694b41100f) | 2026-12-17T11:32:33-08:00 |
| Doors | [`c8588560dd27d386bf40c835b606559124243677`](https://github.com/Protonk/doors/tree/c8588560dd27d386bf40c835b606559124243677) | 2026-12-26T15:28:19-08:00 |
