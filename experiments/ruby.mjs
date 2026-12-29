// Independent preparation and forward search to check the photographic desk.
import assert from 'node:assert/strict';
import { experiment } from '../parley/strip.mjs';
import { deflection, windowSitting } from '../site/light.js';
import { kernel, states } from '../site/material.js?accounts';
import { opening } from '../site/opening.js';
import { pair } from '../site/studies/histories.js';
import { astra } from '../site/studies/returns.js';
import {
  census,
  decode,
  heatBounds,
  outsideSmall,
  overlaps,
  phases,
  quietPhases,
  reading,
  starts,
  visits,
} from '../site/studies/ruby.js';

const bits = (s) => s.toString(2).split('1').length - 1;
const cells = Array.from({ length: 12 }, (_, i) => i);
const neighbours = cells.map((i) =>
  cells.filter((j) => Math.abs(i - j) === 4 || ((i >> 2) === (j >> 2) && (i + j) % 2))
);
const grid = Array.from({ length: 4096 }, (_, s) => {
  const sizes = cells.map((i) => s >> i & 1);
  const k = neighbours.map((js) => js.reduce((n, j) => n + sizes[j], 0));
  const h = k.reduce((n, a, i) => n + (sizes[i] ? a : neighbours[i].length - a), 0) / 2;
  const n = bits(s);
  let d = 0;
  for (let i = 0; i < 8; i++) if (sizes[i] === sizes[i + 4 + (i % 4 === 3 ? -3 : 1)]) d++;
  const successors = cells.filter((i) => k[i]).map((i) => s ^ (1 << i));
  const empty = !sizes.slice(0, 4).some(Boolean) || !sizes.slice(-4).some(Boolean);
  assert.equal(outsideSmall(s), empty);
  assert.equal(states[s].contacts, h);
  assert.equal(states[s].energy12, 12 * h + 3 * d + n * (12 - n));
  assert.deepEqual(kernel[s].flips.map((edge) => edge.to), successors);
  assert.ok(Math.abs(deflection(h)) < .25);
  return { s, n, h, k, empty, successors: [s, ...successors] };
});

// The held-lead window uses two material readings. The first pair agrees only in
// strain. Astra Dot's pair also agrees in bend, including between ticks.
const optical = (path) => path.map((s) => [states[s].strain, deflection(grid[s].h)]);
assert.deepEqual(pair.map((p) => grid[p[1]].h), [10, 7]);
assert.notDeepEqual(optical(pair[0]), optical(pair[1]));
for (const p of experiment('astra', 'optical').paths) {
  assert.deepEqual(optical(p), optical(astra[0]));
}

const initial = grid.filter(({ n, h }) => n === 4 && h === 6);
assert.equal(initial.length, 12);
assert.equal(initial.filter((x) => x.empty).length, 4);
const rates = new Map();
for (const { s, n, h, k, successors } of grid) {
  for (const t of successors.slice(1)) {
    const i = Math.log2(s ^ t);
    assert.ok(grid[t].h - h === (grid[t].n - n) * (2 * k[i] - neighbours[i].length));
    assert.ok(Math.abs(deflection(grid[t].h) - deflection(h)) < .28);
  }
  if (n !== 4 || h !== 6) continue;
  assert.equal(states[s].bands, 0);
  assert.equal(Math.abs(states[s].bragg), 8);
  const changes = successors.slice(1).map((t) => {
    assert.equal(grid[t].n, 5);
    assert.equal(Math.abs(states[t].bragg), 6);
    return [grid[t].h, Math.max(0, states[t].energy12 - states[s].energy12)];
  });
  const key = changes.sort(([a], [b]) => a - b).map(([a, b]) => a + '@' + b).join();
  rates.set(key, (rates.get(key) ?? 0) + 1);
}
assert.deepEqual(Object.fromEntries(rates), {
  '5@0,5@0,8@21,8@21,9@36,9@36': 4,
  '6@0,7@12,7@12,7@12,7@12,10@45': 4,
  '7@12,7@12,7@12,7@12,8@21,8@21': 4,
});
assert.deepEqual(
  census().map(({ h, old, edges }) => [h, edges, old.size, [...old].filter(outsideSmall).length]),
  [
    [5, 8, 4, 4],
    [6, 4, 4, 0],
    [7, 32, 8, 0],
    [8, 16, 8, 4],
    [9, 8, 4, 4],
    [10, 4, 4, 0],
  ],
);
// A one-step ambiguity that survives all later experiments on the common state.
const trace = (path) =>
  path.map((s, i) => {
    if (i) assert.ok(grid[path[i - 1]].successors.includes(s));
    const { large, contacts, energy12, mobile, bands } = states[s];
    return [large, contacts, energy12, mobile, bands];
  });
assert.notEqual(outsideSmall(90), outsideSmall(600));
assert.deepEqual(trace([90, 122, 634]), trace([600, 632, 634]));

// The initial and final images alone would allow unobserved reversals.
// Price every subset of the intermediate population observations.
function forward(readings) {
  return grid.filter(({ s }) => {
    if (!readings[0].has(s)) return false;
    let current = new Set([s]);
    for (const reading of readings.slice(1)) {
      const next = new Set();
      for (const i of current) {
        for (const t of grid[i].successors) if (!reading || reading.has(t)) next.add(t);
      }
      current = next;
    }
    return current.size;
  }).map(({ s }) => s);
}

const sample = windowSitting();
const control = windowSitting({ ruby: false });
const records = [];
assert.ok(overlaps(0, 1));
assert.ok(!overlaps(0, 1.001));
for (const start of visits) {
  const shots = phases.map((phase, i) => {
    const t = start + 8 * i;
    assert.equal(t % 48, phase);
    const { bend, ...ordinary } = sample(t);
    assert.deepEqual(ordinary, control(t));
    // At a settled exposure the displayed state is the previous tick.
    const { n, h } = grid[opening[ordinary.tick - 1]];
    assert.equal(bend, deflection(h));
    assert.ok(Math.abs(ordinary.strain - (-1 / 3 + (n - 4) / 36)) < 1e-12);
    return { n, h };
  });
  records.push(shots);
  const ideal = shots.map(({ n, h }, i) =>
    grid.filter((g) => g.n === n && (i > 0 && i < 6 || g.h === h)).map((g) => g.s)
  );
  const ref = (_phase, n, h) => ({ u: 3 * h, v: n });
  const measured = shots.map(({ n, h }) => ref(0, n, h));
  assert.deepEqual(decode(ref, measured, true), ideal);
  if (start === 20) {
    assert.deepEqual(reading(ref, measured[6], 20, false), []);
    assert.deepEqual(reading(ref, measured[6], 20, true), ideal[6]);
  }
  assert.deepEqual(heatBounds(ideal[0], ideal.at(-1)), start === 20 ? [-12, -12] : [6, 12]);
  assert.equal(starts(decode(ref, shots.map(({ n }) => ref(0, n, 6)), false)).length, 495);
  let minimum = 6;
  for (let mask = 0; mask < 32; mask++) {
    const retained = ideal.map((r, i) => !i || i === 6 || mask & (1 << (i - 1)) ? r : null);
    const old = starts(retained);
    assert.deepEqual(old, forward(retained.map((r) => r && new Set(r))));
    assert.ok(old.length);
    if (mask === 0) assert.equal(old.length, 12);
    if (old.every((s) => grid[s].empty === grid[old[0]].empty)) minimum = Math.min(minimum, bits(mask));
  }
  const initialStates = starts(ideal);
  assert.equal(initialStates.length, start === 20 ? 4 : 8);
  assert.ok(initialStates.every((s) => grid[s].empty === (start === 20)));
  assert.equal(minimum, start === 20 ? 2 : 4);
}
assert.deepEqual(records.map((r) => r.map((x) => x.n)), [[4, 4, 4, 5, 5, 5, 5], [4, 4, 4, 4, 4, 5, 5]]);
assert.deepEqual(records.map((r) => [r[0].h, r.at(-1).h]), [[6, 5], [6, 7]]);

// The same delivered inputs with the contact response available and disabled.
// Every frame in the passage has zero extra bend, including interpolation.
const responsive = windowSitting(), fixed = windowSitting({ ruby: false });
const film = [];
for (let j = 0; j <= 48 * 32; j++) {
  const t = 540 + j / 32;
  const { bend, ...frame } = responsive(t);
  assert.equal(bend, 0);
  assert.deepEqual(frame, fixed(t));
  if (j % (8 * 32)) continue;
  assert.equal(t % 48, quietPhases[film.length]);
  const { n, h } = grid[opening[frame.tick - 1]];
  assert.equal(h, 6);
  film.push({ u: h, v: n });
}
assert.deepEqual(film.map(({ v }) => v), [7, 7, 7, 8, 8, 8, 8]);
const exact = (_phase, n, h) => ({ u: 3 * h, v: n });
const marks = film.map(({ u, v }) => ({ u: 3 * u, v }));
const quiet = decode(exact, marks, true, quietPhases);
const disabled = decode(exact, marks, false, quietPhases);
const adjacent = decode(exact, marks.slice(2, 4), true, quietPhases.slice(2, 4));
const shifts = [1927, 2891, 3373, 3614];
const score = (s) => Math.abs(states[s].bragg);
assert.equal(starts(disabled).length, 792);
assert.equal(starts([...disabled].reverse()).length, 495);
assert.deepEqual(starts(adjacent), shifts);
assert.deepEqual(starts(quiet), shifts);
assert.equal(quiet[0].length, 28);
assert.equal(quiet[6].length, 12);
for (const s of shifts) {
  const matches = grid[s].successors.filter((t) => adjacent[1].includes(t));
  assert.equal(matches.length, 1);
  const [t] = matches, j = Math.log2(t ^ s) - 4;
  assert.ok(j >= 0 && j < 4);
  const gap = 1 << ((j + 2) % 4);
  assert.equal(s, (15 - gap) * 257 + gap * 16);
  assert.deepEqual([score(s), score(t)], [6, 8]);
}
const masks = [];
for (let mask = 0; mask < 32; mask++) {
  const kept = quiet.map((r, i) => !i || i === 6 || mask & (1 << (i - 1)) ? r : null);
  const old = starts(kept);
  assert.deepEqual(old, forward(kept.map((r) => r && new Set(r))));
  if (mask === 0) assert.equal(old.length, 28);
  if (old.length === 4) masks.push(mask);
}
assert.deepEqual(masks, [0b11011, 0b11101, 0b11111]);

// A decline from five rules out order immediately before the change.
// Check the actual decline and every possible one.
const five = grid.filter(({ n }) => n === 5);
assert.equal(five.filter(({ s }) => states[s].crystal).length, 12);
assert.ok(
  five.filter(({ s }) => states[s].crystal).every(({ successors }) =>
    successors.every((t) => grid[t].n >= 5)
  ),
);
assert.deepEqual([opening[95], opening[96]].map((s) => grid[s].n), [5, 4]);
console.log('Ruby · 72 growth edges, 96 erasures and 1,537 frames at zero bend. 792 starts or four.');
