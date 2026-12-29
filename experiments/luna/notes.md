# the joint · photographs and checks

the first sitting used spaced images seen by a model. the account and
reply preceded the [design](design.md). the [first result](first.json)
is the original browser output. the extra checks below came afterwards.

use the window at `462048a1f16e45a3dfef144c16afec05b7388d40`.
with node, playwright and its chromium available, run from the project root.
the first reading used node 24.22.1, playwright 1.62.1, chromium
151.0.7922.34 and swiftshader.

```sh
node experiments/luna.mjs
node experiments/luna.mjs --audit
node experiments/luna.mjs --plates
```

the first command repeats the initial calculation. the second adds
the checks. the last also writes four jpeg illustrations to
[`site/studies/joint/`](../../site/studies/joint/). each is an uncovered
360 × 252 crop from (216,144) at quality 0.94. the browser reads the
full 720 × 450 webgl 2 buffer **before** cropping or compression.
each original exposure has to match the public window byte for byte.
the four checks also require a fresh upload of the unchanged glass to
match every byte.

| dilation and bend | bow | file | left | right | right share |
| --- | --- | --- | ---: | ---: | ---: |
| 150 s | 150 s | [025.jpg](../../site/studies/joint/025.jpg) | 31,704 | 183,361 | 85.26% |
| 438 s | 150 s | [073-bow025.jpg](../../site/studies/joint/073-bow025.jpg) | 5,784 | 175,095 | 96.80% |
| 150 s | 438 s | [025-bow073.jpg](../../site/studies/joint/025-bow073.jpg) | 66,311 | 164,833 | 71.31% |
| 438 s | 438 s | [073.jpg](../../site/studies/joint/073.jpg) | 31,870 | 175,065 | 84.60% |

025 and 073 are six solar circuits apart. the middle two rows are
optical controls. in all four, covering the ruby gives zero on each
side and covering its neighbours gives the original sums. the share
is the loss on the right divided by the loss on both sides.
changing just the bow in the right column of the printed square
takes 12.20 percentage points off the share but only 30 units off
the right subtotal.

the units are sums of `max(0, r − max(g,b) − 24)` over pixel centres.
we split at the nominal joint, 425 stone units along the sill. the worn
edge wanders about that line. the cover changes source colours before
texture filtering, retaining the shader's deflection and ray density.
the reading includes haze, stone relief, tone mapping, the cutoff and
the edges of the aperture. a zero says no pixel met that colour test
in that aperture. these sums cannot account for optical energy.

the other qualifying pair was 023 and 071. for 025 and 073 i also
covered the entire source rectangle, including its blue margins.
the four shares stayed the same. varying the aperture half-width
from 25 to 20 or 30, or the reading cutoff from 24 to 0 or 36, one
at a time, kept the endpoint gap below 0.76 point and each step
above 11 points in magnitude. this check concerns the displayed
pair. the count of pairs belongs to the original settings.

as a separate quiet comparison, shots 052 and 060 interpolate between
attempts 47 and 48, then 53 and 54. every entry from 47 through 54
in the [size record](../../site/opening.js) is 2407. the right share
was 51.657346% both times.
