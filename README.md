# ordinary

> Puddle or crystal, and how would we know the difference?

[![Light from a glass rose on worn stone](site/opening.jpg)](https://ordinary-glass.beloveddrape512.chatgpt.site/)

[The window](https://ordinary-glass.beloveddrape512.chatgpt.site/) ·
[First sitting](https://ordinary-glass.beloveddrape512.chatgpt.site/studies/) ·
[Light](https://ordinary-glass.beloveddrape512.chatgpt.site/studies/meter.html) ·
[Material](https://ordinary-glass.beloveddrape512.chatgpt.site/studies/strip.html) ·
[Two histories](https://ordinary-glass.beloveddrape512.chatgpt.site/studies/histories.html)

The light takes 48 seconds to come round again. The glass keeps going.

## A first sitting

A fresh AI observer watching the first build (0245354)
kept coming back to the red centre on the floor. It seemed to go round
the same corner twice. The corner was the reference. We asked whether
the centre returned to the same place throughout the circuit.

In two runs of the light the ideal central ray retraced its path. The
red centroid in the pictures missed by as much as 0.12 pixel at 640 × 400.
Holding the glass still removed the discrepancy. The lower blue eye
crossed the same nominal joint about 2.7 stone units away on its second
outward trip. [Account](site/studies/index.html) · [Measurement](site/studies/meter.js)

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

The free strain depends only on the count. The camera gets that strain and
the incident light. All four pictures match pixel for pixel. The histories
even rejoin. Sample site 7 after the first attempt and carry that one bit
out. With just this pair promised, it tells which came first.

Admit all 1,369 three-step spin histories from 122 and 223 fit the film.
The [observer’s desk](site/studies/histories.html) computes the survivors
at each delivery and proves a minimum for fixed-site readings on these
two trials. The [seeded window](site/light.js) is a different, much longer
trial under the same law. It never plays a scripted witness.

## Repeat

Serve the static directory from the repository root with Python 3.

```sh
python3 -m http.server 8010 --bind 127.0.0.1 --directory site
```

Open [the picture](http://127.0.0.1:8010/) in a WebGL 2 browser.
The [studies](http://127.0.0.1:8010/studies/) have their own address.
The opening still is available without WebGL. No package install or
build step is needed. To stage a static deployment, `deno task build`
copies the site to `dist/` for the hosting manifest.

Run the enumeration with Deno 2 or Node 24.

```sh
deno task check
# alternatively
node experiments/check.mjs
```

The [experiment](experiments/check.mjs) checks all 4,096 states,
reverse transitions, the heat ledger, the returning excursion, the
opposite orders, delayed reports, minimal probes, the repeating light,
blue crossings and the first 160 attempts from the visitor’s seat.
To check the actual photographs, use **Measure two passages** in
[Light](http://127.0.0.1:8010/studies/meter.html).
Expected differing-pixel counts are 0, 0, 0, 0. Centroids can vary
with the graphics implementation.

One model attempt per visible second and an exaggerated dilation make
this a viewing clock. Physical time is uncalibrated. The picture
starts 9½ attempts in. The original glass and limestone textures are
checked in. To regenerate them use `python3 experiments/maps.py` with
NumPy and Pillow. The JPEG encoder can affect the last few display counts.

## Four starting points

[Before reading Firline](studies/firline.md) ·
[What came across](https://ordinary-glass.beloveddrape512.chatgpt.site/studies/sources.html) ·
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
