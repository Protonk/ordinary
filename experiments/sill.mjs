// Compare like aspect ratios at the same material state. Both cameras
// use the same nominal pane coordinates and 18–23 unit lead margin.
import assert from 'node:assert/strict';
import { depth, edge, foot, joint, seat } from '../site/sill.js';
import { seat as earlier, visible } from '../site/studies/roses.js';
import { estimate, ray, reader } from '../site/studies/roses-read.js';
import { period, sitting, windowSitting } from '../site/light.js';

const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, x + ' vs ' + y);

// The visible corner of the pane is a quadrilateral. The foot crosses
// the left of the picture, the jamb crosses the top. Its four vertices
// suffice to check containment, since the earlier viewport is convex.
for (let w = 320; w <= 4000; w += 10) {
  const h = 1000, now = seat(w, h), before = earlier(w, h);
  const [[left, top], [right, bottom]] = [now.pane(0, 0), now.image(edge, 0)];
  const [end, base] = now.pane(0, bottom + right * now.camera[3]);
  near(base, foot);
  assert.ok(left > 0 && end > 0 && left < edge && end < edge && top > foot && top < 458);
  for (const [u, v] of [[left, top], [edge, now.pane(right, 0)[1]], [edge, foot], [end, foot]]) {
    assert.ok(visible(before([u, 0, v]), w, h));
  }
}

const sample = sitting();
const plates = [[640, 400], [750, 900], [390, 844], [360, 800], [844, 390], [1920, 1080], [3440, 1440]];
const frames = Array.from({ length: 2 * period * 32 }, (_, i) => sample(i / 32));

// Match each instrument exposure to the same point on the slower path.
// The material clock stretches by eight, the sun keeps all 1536 phases.
const watch = windowSitting(), opening = frames[0];
let previous = watch(0);
assert.deepEqual(previous, { ...opening, bend: 0 });
for (let i = 1; i < frames.length * 8; i++) {
  const view = watch(i / 32);
  assert.deepEqual(view.sun, frames[i % (period * 32)].sun);
  assert.equal(view.tick, Math.floor(9.5 + i / 256));
  if (i % 8 === 0) {
    const plate = frames[i / 8];
    assert.equal(view.s, plate.s);
    near(6 * (view.strain - opening.strain), plate.strain - opening.strain);
  }
  // At most one flip per attempt. The cubic ramp has slope at most 3/2.
  assert.ok(Math.abs(view.strain - previous.strain) <= 1.5 / (36 * 256));
  // A flip changes at most four contacts. The largest slope change is
  // between H = 4 and H = 8. Use the same eight-second ramp as the pane.
  assert.ok(Math.abs(view.bend - previous.bend) <= 1.5 / (Math.sqrt(13) * 256));
  previous = view;
}
// A late first draw must still use the original opening as its reference.
const late = windowSitting();
near(late(40).strain, -1 / 3 + 1 / 72);
near(late(48).strain, -1 / 3 + 1 / 36);
assert.deepEqual(late(2 * period), windowSitting()(2 * period));

for (const [w, h] of plates) {
  const pose = seat(w, h);
  for (const d of [0, depth]) assert.ok(visible(pose.image(joint, d), w, h));
  for (const frame of frames) {
    const { strain, sun: [L, D] } = frame;
    const [a, b] = [0, 1].map((i) => {
      const p = pose.image(...ray(frame, i));
      assert.ok(visible(p, w, h));
      const [u, d] = pose.sill(...p);
      assert.ok(d > 0 && d < depth && u < edge);
      // Invert each nominal ray as in beam() and identify the diamond
      // in the original texture coordinates used by experiments/maps.py.
      const height = d / D, s = 1 + .088 * strain;
      near((u - L * height - 272) / s, 136 + 68 * i);
      near((foot + height - 458) / s, -246);
      return u;
    });
    near(estimate(a, b), strain);
  }
}

// WebGL reads rows from the bottom. Check the colour reader on two
// synthetic red pixels, including its behaviour when a mark is lost.
const w = 640, h = 400, pose = seat(w, h), meter = reader(w, h);
const pixels = new Uint8Array(4 * w * h);
assert.equal(meter.pair(pixels), null);
const marks = [0, 1].map((i) => {
  const [x, y] = pose.image(...ray(frames[0], i)).map(Math.floor);
  pixels[4 * ((h - 1 - y) * w + x)] = 255;
  return [x + .5, y + .5];
});
const { a, b } = meter.pair(pixels);
assert.deepEqual([[a.x, a.y], [b.x, b.y]], marks);
console.log(
  'Sill crop inside the original view. Both rays checked at',
  frames.length,
  'exposures in',
  plates.length,
  'seats.',
);
