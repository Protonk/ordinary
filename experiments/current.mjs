// deno run experiments/current.mjs
import assert from 'node:assert/strict';
import { choices, kernel, moves, offer, probability, states } from '../site/material.js?accounts';
import { current, distribution, meanSquare } from '../site/current.js';
import { initial, opening } from '../site/opening.js';
import { portion, showing } from '../site/showing.js';
import { windowSitting } from '../site/light.js';
import { edge, unit } from '../site/studies/clock.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b);
const sum = (a) => a.reduce((x, y) => x + y, 0);
function add(total, terms, factor = 1) {
  for (const [k, n] of terms) {
    const value = (total.get(k) ?? 0) + n * factor;
    if (value) total.set(k, value);
    else total.delete(k);
  }
}

// Check normalization coefficient by coefficient. The empty strip is
// isolated. Even the fully open strip can stay at the same sizes.
for (const [s, { edges, self }] of kernel.entries()) {
  const total = new Map(), same = new Map();
  let hold = 0;
  for (let code = 0; code < choices; code++) {
    const read = offer(s, code);
    hold += (1 - read.acceptance) / choices;
    const match = edges.filter((e) => e.code === code);
    assert.equal(match.length, Number(read.acceptance > 0));
    if (match.length) {
      const [e] = match;
      assert.equal(e.to, read.to);
      assert.equal(e.slip, read.slip);
      assert.equal(e.heat12, Math.round(12 * (states[e.to].energy - states[s].energy)));
      near(probability(e.weight), read.acceptance / choices);
    }
  }
  for (const e of edges) {
    add(total, e.weight);
    if (e.to === s) add(same, e.weight);
  }
  assert.deepEqual(total, new Map([[0, 18]]));
  assert.deepEqual(same, new Map(self));
  near(probability(self), 1 - sum(edges.filter((e) => e.to !== s).map((e) => probability(e.weight))));
  const idle = edges.filter((e) => e.code === -1);
  assert.equal(idle.length, Number(hold > 0));
  if (hold) near(probability(idle[0].weight), hold);
  assert.deepEqual(new Set(moves[s]), new Set(edges.map((e) => e.to)));
  assert.equal(moves[s].length, new Set(moves[s]).size);
  assert.ok(probability(self) >= 1 / 3 - 1e-12 && (s === 0 || !moves[s].includes(0)));
}
const all = current();
all.add(4095, 4095);
assert.equal(all.factors()[0].branches.length, 6);
for (const row of [0, 1, 2]) near(meanSquare(all.factors(), row), 1 / 3);
assert.throws(() => all.add(0, 1));
assert.deepEqual(
  [...distribution(all.factors(), 0)].map(([x, y]) => [x, y.count]).sort(),
  [[-1, 1n], [0, 4n], [1, 1n]].sort(),
);

// Historical control only. The two d's are signed moves in the December
// replay. They are both dots in the size record used by the new window.
const archived = '...5.........8......b0.....815.0.23a18..' +
  '..a40..........8.5..7...1.8..7.5.6a3..7.' +
  '......0.a77.3..b.....................3..' +
  '61.3.30d7..bd.92.94....9b..a.....8....31';
assert.equal(opening.length, 161);
let s = initial, x = 0;
const opportunities = [], path = showing();
for (let i = 1; i <= 160; i++) {
  const code = archived[i - 1] === '.' ? -1 : parseInt(archived[i - 1], 18);
  const move = kernel[s].edges.find((e) => e.code === code);
  assert.equal(move.to, opening[i]);
  assert.equal(path.advance(), opening[i]);
  x += move.slip;
  if (s === move.to && states[s].bands) {
    assert.equal(states[s].bands, 1);
    opportunities.push(i);
  }
  s = move.to;
}
assert.deepEqual(opportunities, [128, 130, 131, 133, 134]);
assert.equal(x, -2);
const view = windowSitting()(1000);
assert.equal(view.tick, 134);
assert.equal(view.s, opening[134]);

// Compare two independent operations at the five opportunities. Add the
// five second moments, or multiply out all the Laurent coefficients first.
const factors = path.factors(), dist = distribution(factors, 0);
assert.deepEqual([...dist].sort(([x], [y]) => x - y).map(([, v]) => Number(v.count)), [
  1,
  5,
  15,
  30,
  45,
  51,
  45,
  30,
  15,
  5,
  1,
]);
const evaluate = (terms) => sum([...terms].map(([k, c]) => Number(c) * Math.exp(-k / 18)));
const masses = [...dist].map(([d, v]) => [d, evaluate(v.terms)]);
const total = sum(masses.map(([, w]) => w));
near(sum(masses.map(([d, w]) => d * d * w)) / total, meanSquare(factors, 0));
near(meanSquare(factors, 0), 1.1461216069787103);
assert.equal(meanSquare(factors, 1), 0);
console.log('243 histories, 30 at −2. Conditional mean square', meanSquare(factors, 0));

// Independent positive enclosures for the rounded stage weights, using
// the clock's range reduction and repeated squaring.
for (const q of [65536n, 1n << 24n, 1n << 32n, 1n << 56n]) {
  for (let k = 0; k < 72; k++) {
    const n = portion(k, q), [lo, hi] = edge(k, 18);
    if (!k) assert.equal(n, q);
    else assert.ok(n * unit <= 18n * q * lo && 18n * q * hi < (n + 2n) * unit);
  }
}

// Recount prefix visits from the stream alone. At every step check the
// winner by its target count minus prior uses, including across a change
// of suffix length. Keep these counters separate from the implementation.
const replay = showing(), recent = [initial];
for (let t = 1; t <= 160; t++) recent.push(replay.advance());
let changes = 0, maximum = 0, run = 0, attempts = 0;
const exposure = [0, 0, 0];
for (const Q of [65536, 16777216]) {
  const used = new Map(), target = new Map(), D = 18n * BigInt(Q);
  const depth = Q === 65536 ? 1 : 2;
  for (let i = 0; i < Q && attempts < 1000000; i++) {
    const before = recent.at(-1), key = recent.slice(-depth).join('/');
    const next = replay.advance();
    const successors = moves[before];
    if (!used.has(key)) used.set(key, successors.map(() => 0n));
    if (!target.has(before)) {
      const shares = successors.slice(0, -1).map((b) =>
        portion(Math.max(0, states[b].energy12 - states[before].energy12), BigInt(Q))
      );
      shares.push(D - shares.reduce((a, b) => a + b, 0n));
      target.set(before, shares);
    }
    const counts = used.get(key), parts = target.get(before);
    const visits = counts.reduce((a, b) => a + b, 1n);
    const due = counts.map((n, j) => visits * parts[j] - n * D);
    const winner = due.indexOf(due.reduce((a, b) => a > b ? a : b));
    assert.equal(next, successors[winner]);
    counts[winner]++;
    due[winner] -= D;
    assert.ok(due.every((x) => x > -D && x <= BigInt(due.length - 1) * D));
    recent.push(next);
    if (recent.length > 2) recent.shift();
    if (before !== next) {
      changes++;
      run = 0;
    } else {
      maximum = Math.max(maximum, ++run);
      for (let j = 0; j < 3; j++) {
        if (states[before].bands & (1 << j)) {
          exposure[j] += 2 / (18 * probability(kernel[before].self));
        }
      }
    }
    attempts++;
  }
}
const long = replay.factors();
for (let j = 0; j < 3; j++) near(meanSquare(long, j) - meanSquare(factors, j), exposure[j]);
console.log(
  'After the opening ·',
  attempts,
  'attempts,',
  changes,
  'reversals, longest unchanged run',
  maximum,
);
const mass = states.map((s, i) => i === 0 ? 0 : Math.exp(-s.energy12 / 18));
console.log(
  'Conditional square per attempt and equilibrium limit by row',
  exposure.map((v, j) => [
    v / attempts,
    sum(mass.map((w, s) => states[s].bands & (1 << j) ? w : 0)) / sum(mass) / 9,
  ]),
);
