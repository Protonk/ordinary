// deno run experiments/check.mjs   or   node experiments/check.mjs
import assert from 'node:assert/strict';
import { bit, choices, kernel, moves, offer, states, temperature } from '../site/material.js';
import { initial, period, sitting, sunlight } from '../site/light.js';
import { showing } from '../site/showing.js';
import { opening } from '../site/opening.js';
import {
  all,
  compatible,
  film,
  findPair,
  first,
  histories,
  knowledge,
  pair,
  verdict,
} from '../site/studies/histories.js';

const spin = (s, i) => bit(s, i) * 2 - 1;
let transitions = 0, coexist = 0;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-11, a + ' != ' + b);
for (const [s, state] of states.entries()) {
  // Direct sum of local spring energies, net stress and Fourier amplitude.
  let elastic = 0, force = 0, amplitude = 0;
  for (let i = 0; i < 12; i++) {
    const dx = state.strain - spin(s, i);
    elastic += dx * dx / 4;
    force += dx / 2;
    amplitude += spin(s, i) * (-1) ** ((i % 4) + Math.floor(i / 4));
  }
  near(force, 0);
  near(elastic, state.elastic);
  assert.equal(state.crystal, amplitude ** 2 >= 64);
  let secondMoment = 0;
  for (let code = 0; code < choices; code++) {
    const { to, cost, acceptance: a, slip } = offer(s, code);
    if (!a) continue;
    const back = offer(to, code < 12 ? code : code ^ 1);
    assert.equal(back.to, s);
    assert.equal(back.slip + slip, 0);
    near(cost, states[to].energy - state.energy);
    near(a / back.acceptance, Math.exp(-cost / temperature));
    secondMoment += a * slip * slip / choices;
    transitions++;
  }
  assert.equal(state.flow, secondMoment > 0);
  if (state.flow && state.crystal) coexist++;
}
console.log(
  '4096 free states,',
  transitions,
  'directed accepted channels,',
  coexist,
  'with both capacities',
);
assert.equal(coexist, 6);
assert.ok(all.some((p) => states[p.at(-1)].flow && states[p.at(-1)].crystal));

// Returning excursion, a neighbour taking the opportunity, and a control.
assert.equal(offer(122, 3).acceptance, 0);
assert.equal(offer(122, 7).to, 250);
assert.equal(offer(250, 7).to, 122);
assert.equal(offer(250, 3).to, 242);
assert.equal(offer(242, 7).to, 114);
assert.ok(offer(122, 7).acceptance < 1);
assert.equal(offer(250, 14).slip, 1);
assert.equal(offer(250, 15).slip, -1);

function counts(paths) {
  const groups = {};
  for (const p of paths) groups[verdict(p)] = (groups[verdict(p)] ?? 0) + 1;
  return groups;
}
assert.equal(all.length, 1369);
assert.equal(findPair(histories(initial, 2)), undefined);
assert.deepEqual(pair, [[122, 250, 762, 730], [122, 634, 762, 730]]);
assert.equal(film(pair[0]), film(pair[1]));
console.log('All paths', counts(all));
const matching = compatible(pair[0], 4);
assert.equal(matching.length, 223);
assert.deepEqual(matching.filter((p) => p[3] === 730), pair);
console.log('Film', film(pair[0]), counts(matching));
for (const p of pair) {
  console.log(verdict(p), p);
  for (const [i, s] of p.entries()) {
    const a = states[s], code = i ? Math.log2(p[i - 1] ^ s) : null;
    console.log({
      i,
      s,
      large: a.large,
      bragg: a.bragg,
      bands: a.bands,
      energy: a.energy,
      flip: code,
      probability: i ? offer(p[i - 1], code).acceptance / choices : null,
    });
  }
  for (
    const [prior, probe, sites] of [[all, false, 0], [pair, false, 0], [pair, true, 0], [all, true, 0], [
      all,
      false,
      672,
    ]]
  ) {
    const remaining = compatible(p, 4, prior, probe, sites);
    const known = ['flow', 'crystal'].map((k) => knowledge(p, k, prior, probe, sites));
    console.log({ prior: prior.length, probe, sites, remaining: remaining.length, known });
    if (!probe && !sites) assert.deepEqual(known, [null, null]);
    if (probe && prior === pair) assert.deepEqual(known, [3, 3]);
    if (probe && prior === all) assert.ok(known.includes(null));
    if (sites) assert.deepEqual(known, ['flow', 'crystal'].map((k) => first(p, k) + 1));
  }
}
// Find all smallest sets of fixed, directly imaged sites certifying the
// two first-hit times on BOTH trials without a pair promise.
let min = 13, masks = [];
for (let mask = 0; mask < 4096; mask++) {
  const size = states[mask].large;
  if (size > min) continue;
  const sufficient = pair.every((p) =>
    compatible(p, 4, matching, false, mask).every((q) =>
      ['flow', 'crystal'].every((k) => first(q, k) === first(p, k))
    )
  );
  if (!sufficient) continue;
  if (size < min) masks = [];
  min = size;
  masks.push(mask);
}
console.log(
  'Smallest site sets',
  min,
  masks.map((m) => Array.from({ length: 12 }, (_, i) => i).filter((i) => bit(m, i))),
);

const path = showing(), watch = sitting();
let heat = 0, previous = initial;
for (let tick = 1; tick <= 2000; tick++) {
  const s = path.advance();
  const edges = kernel[previous].edges.filter((e) => e.to === s);
  assert.ok(edges.length && edges.every((e) => e.heat12 === edges[0].heat12));
  heat += edges[0].heat12;
  assert.equal(heat, states[s].energy12 - states[initial].energy12);
  if (tick < opening.length) assert.equal(s, opening[tick]);
  if (tick >= 10) assert.equal(watch(tick - 9.5).s, s);
  previous = s;
}
for (let i = 0; i < period * 32; i++) assert.deepEqual(sunlight(i / 32), sunlight(i / 32 + period));
console.log('2000 size transitions. Bath and repeat checks passed.');
assert.deepEqual(masks, [672]);

// The short proof in the study uses four decoys per watched site.
// Removing that site requires reading every one of its substitutes.
for (const [t, site] of [7, 9, 5].entries()) {
  for (const other of site === 5 ? [1, 3, 4, 6] : [0, 2, 8, 10]) {
    const q = pair[0].map((s, i) => i <= t ? s : s ^ (1 << site) ^ (1 << other));
    assert.ok(matching.some((p) => p.every((s, i) => q[i] === s)));
    if (site === 7) assert.notEqual(first(q, 'flow'), 1);
    else assert.equal(first(q, 'crystal'), -1);
  }
}

// First sitting, before the close view. Pale blue eye of the lower lobe.
// Nominal joint in the second course,
// before the surface relief and optical spread. Detect sign changes at
// 0.001 viewing second intervals, retaining all of them.
const scan = sitting(), crossings = [];
let lastX = 0;
for (let i = 0; i <= 2000 * period; i++) {
  const t = i / 1000;
  const { strain, sun: [along, depth] } = scan(t);
  const h = 458 - 126 * (1 + .088 * strain);
  const x = 272 + along * h - 534, d = depth * h;
  if (lastX * x < 0 && d >= 217 && d < 434) crossings.push({ t, d });
  lastX = x;
}
console.log('First sitting, blue crossings', crossings);
assert.equal(crossings.length, 4);

const crystal = opening.findIndex((s) => states[s].crystal);
const flow = opening.findIndex((s) => states[s].flow);
const opportunity = opening.findIndex((s, t) => opening[t - 1] === s && states[s].flow);
console.log('First order, open band and possible slip', { crystal, flow, opportunity });
assert.deepEqual([crystal, flow, opportunity], [4, 127, 128]);

// Give a second reader more than the interpolated public view, namely
// the exact population after every attempt, including the prehistory.
// Keep reachable end states with and without each hit forbidden.
const forbidden = [null, 'flow', 'crystal', 'both'];
let sets = forbidden.map(() => new Set([initial]));
for (let t = 1; t <= 160; t++) {
  const s = opening[t];
  sets = sets.map((prev, j) => {
    const key = forbidden[j], next = new Set();
    for (const v of prev) {
      for (const w of moves[v]) {
        const a = states[w];
        if (a.large !== states[s].large) continue;
        if (key === 'both' ? a.flow || a.crystal : key && a[key]) continue;
        next.add(w);
      }
    }
    return next;
  });
}
console.log(
  'Possible endpoints after 160, unrestricted, no flow, no crystal, neither',
  sets.map((a) => a.size),
);
assert.deepEqual(sets.map((a) => a.size), [924, 840, 850, 766]);
