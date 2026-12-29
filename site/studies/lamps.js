// A size bridge. Rescale both sums by the same factor after each report.
import { kernel, probability, states } from '../material.js';

export const start = 819;
export const settings = [[6, 0], [2, 0], [1, 0], ...[256, 128, 64, 32, 1].map((g) => [1, g])];

export function bridge(r, gap, attempts = 2048) {
  if (![r, gap, attempts].every((x) => Number.isSafeInteger(x) && x >= 0)) {
    throw new RangeError('Expected integral radius, spacing and duration');
  }
  const n = states.length, keep = states.map((s) => Math.abs(s.bragg) <= 2 * r);
  const from = [], to = [], weight = [];
  for (let i = 1; i < n; i++) {
    if (!keep[i]) continue;
    const { flips, self } = kernel[i];
    // self collects holds and both directions of every available slip.
    from.push(i);
    to.push(i);
    weight.push(probability(self));
    for (const e of flips) {
      if (keep[e.to]) {
        from.push(i);
        to.push(e.to);
        weight.push(probability(e.weight));
      }
    }
  }
  const p = new Float64Array(n), q = new Float64Array(n);
  const u = new Float64Array(n), v = new Float64Array(n);
  let log = 0;
  p[start] = 1;
  for (let step = 1; step <= attempts; step++) {
    u.fill(0);
    v.fill(0);
    for (let a = 0; a < from.length; a++) {
      const i = from[a], j = to[a], w = weight[a];
      u[j] += w * p[i];
      v[j] += w * (q[i] + (i === j ? 0 : p[i]));
    }
    const test = gap > 0 && step % gap === 0;
    let total = 0;
    for (let i = 1; i < n; i++) {
      if (test && states[i].contacts > 15) u[i] = v[i] = 0;
      total += u[i];
    }
    log += Math.log10(total);
    for (let i = 1; i < n; i++) {
      p[i] = u[i] / total;
      q[i] = v[i] / total;
    }
  }
  return { r, gap, attempts, mean: q[start] / p[start], logMass: log + Math.log10(p[start]) };
}
