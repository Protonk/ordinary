// Forward from the preparation with the window kernel, backward from
// the reunion with a fresh list of bonds and no rescaling.
import { bridge, settings } from '../site/studies/lamps.js';

function check(ok) {
  if (!ok) throw Error('Inconsistent lamp calculation');
}
const bit = (s, i) => (s >> i) & 1;
const bonds = [], diagonal = [];
for (let i = 0; i < 12; i++) {
  const next = 4 * Math.floor(i / 4) + (i + 1) % 4;
  bonds.push([i, next]);
  if (i < 8) {
    bonds.push([i, i + 4]);
    diagonal.push([i, next + 4]);
  }
}
const plates = Array.from({ length: 4096 }, (_, x) => {
  let n = 0, score = 0;
  for (let i = 0; i < 12; i++) {
    n += bit(x, i);
    score += bit(x, i) * (-1) ** (i + Math.floor(i / 4));
  }
  const count = (edges) => edges.filter(([i, j]) => bit(x, i) === bit(x, j)).length;
  const h = count(bonds);
  return { h, score, e: 12 * h + 3 * count(diagonal) + n * (12 - n) };
});
const matrix = plates.map(({ e }, x) => {
  let hold = 1;
  const hops = [];
  for (let i = 0; i < 12; i++) {
    if (!bonds.some(([a, b]) => (a === i && bit(x, b)) || (b === i && bit(x, a)))) continue;
    const y = x ^ (1 << i), w = Math.exp(-Math.max(0, plates[y].e - e) / 18) / 18;
    hold -= w;
    hops.push([y, w]);
  }
  return { hold, hops };
});

function backward(r, g, n) {
  const allowed = plates.map((s) => Math.abs(s.score) <= r);
  const live = [], ends = [0], dest = [], weight = [];
  for (let x = 0; x < 4096; x++) {
    if (allowed[x]) {
      live.push(x);
      for (const [y, w] of matrix[x].hops) {
        if (allowed[y]) {
          dest.push(y);
          weight.push(w);
        }
      }
      ends.push(dest.length);
    }
  }
  let u = new Float64Array(4096), v = u.slice(), p = u.slice(), q = u.slice();
  u[819] = 1;
  for (let t = n; t > 0; t--) {
    if (g && t % g === 0) { for (const x of live) if (plates[x].h > 15) u[x] = v[x] = 0; }
    for (let j = 0; j < live.length; j++) {
      const x = live[j];
      let a = matrix[x].hold * u[x], b = matrix[x].hold * v[x];
      for (let k = ends[j]; k < ends[j + 1]; k++) {
        const y = dest[k];
        a += weight[k] * u[y];
        b += weight[k] * (u[y] + v[y]);
      }
      p[x] = a;
      q[x] = b;
    }
    [u, p] = [p, u];
    [v, q] = [q, v];
  }
  return [v[819] / u[819], Math.log10(u[819])];
}
const near = (a, b) => Math.abs(a - b) < 1e-8;
const pilot = [
  [671.022544, -5.275753],
  [791.050759, -47.010561],
  [313.097600, -97.598544],
  [343.653162, -103.300272],
  [476.283200, -109.003764],
  [649.034732, -110.896440],
  [652.039822, -111.064913],
  [651.232738, -111.191758],
];
console.log('r    gap      reversals     log10 joint mass');
for (const [j, [r, g]] of settings.entries()) {
  const { mean, logMass } = bridge(r, g);
  const [a, b] = backward(r, g, 2048);
  check(near(mean, a) && near(logMass, b));
  check(Math.abs(mean - pilot[j][0]) < 5.01e-7 && Math.abs(logMass - pilot[j][1]) < 5.01e-7);
  console.log(
    r,
    String(g || 'off').padStart(6),
    mean.toFixed(6).padStart(15),
    logMass.toFixed(6).padStart(17),
  );
}
// Non-palindromic schedules catch a misplaced mask in the reverse sweep.
for (const [r, g, n] of [[1, 5, 14], [0, 1, 18], [2, 3, 19], [1, 0, 0]]) {
  const { mean, logMass } = bridge(r, g, n);
  const [a, b] = backward(r, g, n);
  check(near(mean, a) && near(logMass, b));
  if (!r) check(mean === 0 && near(logMass, n * Math.log10(matrix[819].hold)));
}
console.log('Forward and backward sums agree. Radius 6 disables the first test.');
