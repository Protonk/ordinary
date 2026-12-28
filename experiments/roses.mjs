// Run with deno run experiments/roses.mjs or node experiments/roses.mjs
import assert from 'node:assert/strict';
import { period, sitting, sunlight } from '../site/light.js';
import {
  antipodes,
  diffuse,
  floorAt,
  hidden,
  interval,
  layout,
  origins,
  pixelCentre,
  ruler,
  seat,
  visible,
} from '../site/studies/roses.js';

function near(a, b, tol = 1e-9) {
  assert.ok(Math.abs(a - b) < tol, a + ' differs from ' + b);
}
const watch = sitting();
const frames = Array.from({ length: 32 * period }, (_, i) => watch(i / 32));
const marks = [544, 418, -126];
const jointData = (map, n) => [0, 1, 2].map((i) => [[131, 217 * (n + i)], [943, 217 * (n + i)]].map(map));

// Rebuild the fragment shader's backwards sampling pipeline at a
// subpixel position. A nominal centre must yield U=.5, V=.5+k.
function inverse([x, y], w, h, { sun: [L, D], strain: e }) {
  const aspect = w / h, a = Math.min(1, Math.max(0, (aspect - .5) / 1.05));
  const f = a * a * (3 - 2 * a), side = .8 * f + .105 * (1 - f);
  const span = Math.max(940, Math.min(1300, 1370 / aspect));
  const px = (x / w - .5) * span * aspect, py = (y / h - .5) * span;
  const z = 1 + .00010 * py - .00015 * px;
  const sx = px / z + 429 * (1 - f) + 777 * f, sy = py / z + 437;
  const d = (sy - 666 + .4 * sx) / .86, height = d / D;
  const u = sx - side * d - height * L;
  return [(u - 272) / (544 * (1 + .088 * e)) + .5, (height - 458) / (544 * (1 + .088 * e)) + .5];
}
for (
  const [w, h, expected] of [[640, 400, [283, 576, 1536]], [390, 844, [0, 98, 1536]], [750, 900, [
    198,
    353,
    1536,
  ]]]
) {
  const project = seat(w, h);
  const read = ruler(jointData(project, 1));
  const report = marks.map((off) => {
    let seen = 0, settled = 0, identified = 0, widest = 0;
    for (const [tick, data] of frames.entries()) {
      const A = project(floorAt(data, 0)), B = project(floorAt(data, off));
      const [u, v] = inverse(B, w, h, data);
      near(u, .5);
      near(v, .5 + off / 544);
      // Nominal wall, sill and beam aperture before texturing.
      for (const z of [0, off]) {
        const [L, D] = data.sun, y = 458 + z * (1 + .088 * data.strain);
        assert.ok(y * D > 121 && y > 186 + 83 / D && 272 < 544 - 83 * L / D);
      }
      assert.ok(visible(A, w, h));
      if (!visible(B, w, h)) continue;
      seen++;
      const options = origins(read(A), read(B), off);
      assert.equal(options.length, 1);
      assert.equal(options[0].n, 1);
      near(options[0].e, data.strain);
      // Swap the three joints for two exposures at opposite phases
      // and one more pair at a distinct direction.
      const partner = tick % 768 < 32 ? 26 * 32 : 24 * 32;
      const pair = [0, off].map((z) => project(floorAt(frames[partner], z)));
      assert.ok(visible(pair[1], w, h));
      const opposite = (t) => project(floorAt(frames[(t + 768) % 1536], 0));
      const estimate = antipodes([A, B], pair, opposite(tick), opposite(partner), off);
      near(estimate, data.strain);
      if (w === 640 && off === 544 && (tick === 688 || tick === 720)) {
        const rounded = antipodes(
          [A, B].map(pixelCentre),
          pair.map(pixelCentre),
          pixelCentre(opposite(tick)),
          pixelCentre(opposite(partner)),
          off,
        );
        near(rounded, tick === 688 ? -.349 : 10.603, .0005);
      }
      const [lo, hi] = interval(read, pixelCentre(A), pixelCentre(B), off);
      assert.ok(lo <= data.strain + 1e-9 && data.strain <= hi + 1e-9);
      const compatible = Array.from({ length: 13 }, (_, i) => (i - 6) / 6).filter((e) =>
        e >= lo - 1e-9 && e <= hi + 1e-9
      );
      if (tick % 32 === 16) {
        settled++;
        if (compatible.length === 1) identified++;
      }
      widest = Math.max(widest, hi - lo);
    }
    return { off, seen, widest, settled, identified };
  });
  console.log(w, h, report);
  assert.deepEqual(report.map((r) => r.seen), expected);
}

// Calibrate from arbitrarily foreshortened joints. No shader camera
// used here. Check all three possible choices of first course.
const camera = (
  [u, d],
) => [(2 * u + 5 * d + 17) / (1 + .0007 * u - .00023 * d), (4 * d - u - 37) / (1 + .0007 * u - .00023 * d)];
for (const n of [1, 2, 3]) {
  const read = ruler(jointData(camera, n));
  for (const data of frames) {
    for (const offset of [544, 418, -126]) {
      const [a, b] = [0, offset].map((o) => read(camera(floorAt(data, o))));
      const found = origins(a, b, offset);
      assert.equal(found.length, 1);
      assert.equal(found[0].n, n);
      near(found[0].e, data.strain);
    }
  }
}

// No camera and only two lines. Produce an explicit alternative world
// with the same two points and lines under a different homography.
// The sun in each world lies on the original illumination ellipse.
const P = 217, Q = 434, t = 1e-4;
const g = (d) => ((1 + t * (P + Q)) * d - t * P * Q) / (1 + t * d);
near(g(P), P);
near(g(Q), Q);
const H = 458, D = .98, L = .88, r = L / D;
const altD = g(H * D) / H, altL = .54 + .34 * Math.sqrt(1 - ((altD - .98) / .15) ** 2);
const altR = altL / altD;
const altE = ((g((H + 544) * D) / altD - H) / 544 - 1) / .088;
assert.ok(Math.abs(altE) <= 1 && Math.abs(altE) > .05);
const transform = ([u, d]) => [272 + altR * g(d) + (u - 272 - r * d) / (1 + t * d), g(d)];
const undo = ([u, d]) => {
  const oldD = (d + t * P * Q) / (1 + t * (P + Q) - t * d);
  return [272 + r * oldD + (u - 272 - altR * d) * (1 + t * oldD), oldD];
};
for (const off of [0, 544]) {
  const land = floorAt({ sun: [L, D], strain: 0 }, off);
  const alternative = floorAt({ sun: [altL, altD], strain: altE }, off);
  transform(land).forEach((x, i) => near(x, alternative[i]));
  camera(undo(alternative)).forEach((x, i) => near(x, camera(land)[i]));
}
console.log('Two-joint alternatives', { D, L, altD, altL, altE });

// Three exposures with known time gaps but unknown solar phase. Work
// in floor units centred on the common foot, rescaled by 458.
function triangle(shift) {
  const points = [0, 12, 24].map((t) => sunlight(t + shift).slice(0, 2));
  const [[x, y], [u, v]] = points, det = x * v - y * u;
  const basis = ([a, b]) => {
    const A = (a * v - b * u) / det, B = (x * b - y * a) / det;
    return [A, B, 1 - A - B]; // weights of first two primaries and O
  };
  return { points, basis };
}
const old = triangle(0), shifted = triangle(.01);
const prior = old.basis(old.points[2]), next = shifted.basis(shifted.points[2]);
// Diagonal in the respective projective bases, with factors chosen
// so the third primary maps to its shifted counterpart too.
const factors = next.map((x, i) => x / prior[i]);
assert.ok(factors.every((x) => x > 0));
function shiftCamera(p) {
  const w = old.basis(p).map((x, i) => factors[i] * x);
  return [0, 1].map((i) =>
    (w[0] * shifted.points[0][i] + w[1] * shifted.points[1][i]) / (w[0] + w[1] + w[2])
  );
}
const alternatives = old.points.map((p, i) => {
  const q = shifted.points[i];
  shiftCamera(p).forEach((x, j) => near(x, q[j]));
  const secondary = shiftCamera(p.map((x) => x * (1 + 544 / 458)));
  const e = ((secondary[1] / q[1] - 1) * 458 / 544 - 1) / .088;
  near(secondary[0], q[0] * (1 + 544 * (1 + .088 * e) / 458));
  assert.ok(Math.abs(e) < 1 && Math.abs(e) > .01);
  return e;
});
console.log('Three shifted strains indistinguishable from zero', alternatives);

// Independently form the observation matrix for the spatial vs temporal
// trade. The determinant follows by multiplying its diagonal entries.
for (let k = 1; k <= 12; k++) {
  for (let m = 1; m <= k; m++) {
    for (const rate of [.25, .1, .5]) {
      const cols = Array.from({ length: k }, (_, j) => {
        let step = Array.from({ length: k }, (_, i) => +(i === j));
        const obs = Array.from({ length: m }, (_, r) => +(j <= r));
        for (let t = 1; t <= k - m; t++) {
          step = diffuse(step, rate);
          near(step.reduce((a, b) => a + b, 0), 1);
          obs.push(step.slice(0, m).reduce((a, b) => a + b, 0));
        }
        return obs;
      });
      for (let i = 0; i < k; i++) {
        near(cols[i][i] / rate ** Math.max(0, i - m + 1), 1);
        for (let j = i + 1; j < k; j++) assert.equal(cols[j][i], 0);
      }
    }
  }
}
console.log('Nominal rays, unnumbered joints, pixel intervals and local diffusion passed.');

// Check the infinite-time nullity formula on every nonempty mark set
// through k=9. Work in piece coordinates, not sums. Propagate each
// observation row by the symmetric matrix 4A at exchange rate 1/4.
// All operations are exact, including Gaussian elimination over Q.
function observations(k, mark) {
  const rows = [Array.from({ length: k }, (_, i) => BigInt(i < mark))];
  for (let t = 1; t < k; t++) {
    const row = rows[t - 1];
    rows.push(row.map((x, i) => 2n * x + (row[i - 1] ?? x) + (row[i + 1] ?? x)));
  }
  return rows;
}
function rank(rows, k) {
  const basis = [];
  for (const row of rows) {
    let v = row.slice();
    for (let i = 0; i < k; i++) {
      if (v[i] === 0n) continue;
      if (!basis[i]) {
        basis[i] = v;
        break;
      }
      const p = basis[i];
      v = v.map((x, j) => x * p[i] - p[j] * v[i]);
    }
  }
  return basis.filter(Boolean).length;
}
let count = 0;
for (let k = 1; k <= 9; k++) {
  const marks = Array.from({ length: k }, (_, j) => j + 1);
  const rows = marks.map((j) => observations(k, j));
  for (let mask = 1; mask < (1 << k); mask++) {
    const set = marks.filter((j) => mask & (1 << (j - 1)));
    const r = rank(set.flatMap((j) => rows[j - 1]), k);
    assert.equal(hidden(k, set), k - r);
    count++;
  }
}
console.log('Exact rank agrees with gcd for all', count, 'mark sets.');
for (let k = 1; k <= 24; k++) {
  for (let m = 1; m <= k; m++) {
    const { marks, r } = layout(k, m);
    assert.ok(marks.length <= m && (r - 1) * m < k);
    const rows = marks.flatMap((j) => observations(k, j).slice(0, Math.min(r, k - j + 1)));
    assert.equal(rows.length, k);
    assert.equal(rank(rows, k), k);
  }
}
console.log('Optimal exposure layouts through 24 pieces have full rank.');
