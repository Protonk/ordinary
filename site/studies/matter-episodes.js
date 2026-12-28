// Original 4 × 3 energy and gate rules with a selectable bath energy.
// The spins evolve throughout. Stop an ordered spell at its first exit.
import { states } from '../material.js';

export function episodes(T, matches, n) {
  if (!(T >= .25 && T <= 4) || ![10, 11, 12].includes(matches) || !Number.isInteger(n) || n < 0) {
    throw new Error('Invalid persistence test');
  }
  const threshold = 2 * matches - 12;
  const z = states.reduce((a, s, i) => i ? a + Math.exp(-s.energy / T) : a, 0);
  const inside = states.flatMap((s, i) => Math.abs(s.bragg) >= threshold ? [i] : []);
  const index = new Map(inside.map((s, i) => [s, i]));
  const edges = inside.map((s, i) => {
    const from = states[s];
    let hold = 1, exit = 0;
    const moves = [];
    for (let j = 0; j < 12; j++) {
      if (!(from.mobile & (1 << j))) continue;
      const to = s ^ (1 << j);
      const p = Math.exp(Math.min(0, (from.energy - states[to].energy) / T)) / 18;
      hold -= p;
      if (index.has(to)) moves.push([index.get(to), p]);
      else exit += p;
    }
    moves.push([i, hold]);
    return { moves, exit, mass: Math.exp(-from.energy / T) / z };
  });
  const occupancy = edges.reduce((a, e) => a + e.mass, 0);
  const flux = edges.reduce((a, e) => a + e.mass * e.exit, 0);
  // At an entrance the law on the inside equals the reversed exit law.
  let p = new Float64Array(edges.length).fill(1), next = new Float64Array(p.length);
  const curve = [];
  for (let t = 0; t <= n; t++) {
    let entry = 0, snapshot = 0;
    edges.forEach(({ moves, mass, exit }, i) => {
      entry += p[i] * mass * exit;
      snapshot += p[i] * mass;
      let future = 0;
      for (const [j, prob] of moves) future += prob * p[j];
      next[i] = future;
    });
    curve.push({ entry: entry / flux, snapshot: snapshot / occupancy });
    [p, next] = [next, p];
  }
  return { occupancy, flux, mean: occupancy / flux, curve };
}
