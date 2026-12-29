// deno run experiments/luna/release.mjs
// Give the late reader all twelve sizes at five. Keep the first clamp.
import assert from 'node:assert/strict';
import { bit, kernel, probability, states } from '../../site/material.js';

const record = [[7, 1, 13], [8, 0, 12], [7, -1, 11], [8, 0, 12]];
let paths = [{ path: [819], word: [], mass: 1 }];
for (const [n, s, h] of record) {
  // The population changes every time, so only flips can match.
  const next = [];
  for (const { path, word, mass } of paths) {
    for (const { to, code, weight } of kernel[path.at(-1)].flips) {
      const x = states[to];
      if (x.large !== n || x.bragg !== 2 * s || x.contacts !== h) continue;
      next.push({ path: [...path, to], word: [...word, code], mass: mass * probability(weight) });
    }
  }
  paths = next;
}
assert.equal(paths.length, 4);
const normal = paths.reduce((sum, p) => sum + p.mass, 0);
const flag = (p) => Math.floor(states[p[3]].energy12 / 6) % 2;
const target = (p) => Number(p.some((x) => states[x].flow));
for (const { path, word, mass } of paths) {
  console.log(word, 'bit', flag(path), 'answer', target(path), 'conditional mass', mass / normal);
}

// Pool by everything the reader knows. Within each cell the best
// compulsory yes/no answer discards the smaller of the two masses.
function risk(i) {
  const cells = new Map();
  for (const { path, mass } of paths) {
    const x = path[4];
    for (const { to, code, weight } of kernel[x].edges) {
      const y = code === i ? x : to;
      const key = [flag(path), bit(x, i), y].join();
      if (!cells.has(key)) cells.set(key, [0, 0]);
      cells.get(key)[target(path)] += (mass / normal) * probability(weight);
    }
  }
  const errors = [...cells.values()].map(([a, b]) => Math.min(a, b));
  return errors.reduce((a, b) => a + b, 0);
}
const errors = Array.from({ length: 12 }, (_, i) => risk(i));
const best = Math.min(...errors);
assert.ok(Math.abs(best - (1 + Math.exp(-10 / 18)) / (36 * (1 + Math.exp(6 / 18)))) < 1e-14);
assert.deepEqual(errors.flatMap((e, i) => e === best ? [i] : []), [2, 8]);
console.log('conditional risk by address', errors);

// Change the instrument. Before choosing the site at five, ask whether
// a size in row zero flipped during the release. One outer row is safe.
const cells = new Map();
function list(path, reports) {
  if (path.length === 5) {
    const key = [flag(path), ...reports].join();
    if (!cells.has(key)) cells.set(key, [[], []]);
    cells.get(key)[target(path)].push(path[4]);
    return;
  }
  for (const y of new Set(kernel[path.at(-1)].edges.map((e) => e.to))) {
    const { large, bragg, contacts } = states[y];
    if (Math.abs(bragg) <= 2 && contacts <= 15) {
      list([...path, y], [...reports, large, bragg / 2, contacts]);
    }
  }
}
list([819], []);
let ambiguous = 0;
for (const [no, yes] of cells.values()) {
  if (!no.length || !yes.length) continue;
  ambiguous++;
  let usable = 4095;
  for (const x of no) for (const y of yes) usable &= x ^ y;
  assert.ok((usable & 15) && (usable & 3840));
}
assert.equal(ambiguous, 40);
console.log(ambiguous, 'ambiguous records can each be read on either outer row');
