import assert from 'node:assert/strict';
import { experiment } from '../parley/strip.mjs';
import { edge } from '../site/studies/clock.js';
import { few, prepare, quiet, rates } from '../site/studies/exterior.js';
import { bit, kernel, probability, states } from '../site/material.js';
import { opening } from '../site/opening.js';
import { flat, settle } from '../site/lead.js';
import { chainBound, circuit, lifetime, support, survival, unit, visits } from '../site/studies/fossil.js';
import { change, choices, first, ideal, reference, seconds } from '../site/studies/imprint.js';
import { ledger } from '../site/studies/returns.js';

const cost = (s, i) => kernel[s].flips.find((e) => e.code === i)?.heat12;
const approx = (x) => Number(x) / Number(unit);
const data = {};
assert.deepEqual([cost(90, 8), cost(346, 11), cost(2394, 8), cost(2138, 11)], [-12, -8, -10, undefined]);
assert.equal(cost(346, 8), 12);
assert.equal(cost(2395, 8), -8);
for (const s of states.keys()) {
  // The fourth edge need not exist to compare withdrawal costs.
  if (bit(s, 8) && !bit(s, 11) && cost(s, 8) !== undefined) {
    assert.equal(cost(s + 2048, 8) - cost(s, 8), -22);
  }
}
for (let i = 0; i <= 32; i++) {
  const r = i / 32;
  const frames = circuit.map((s) => support(s, r));
  for (let j = 1; j < frames.length; j++) {
    const a = frames[j - 1], b = frames[j];
    assert(Math.abs(6 * Math.abs(b.change - a.change) + Math.abs(b.reaction - a.reaction) - 1) < 1e-12);
    const expected = [-12 + r, -8 + 3 * r, -10 - 3 * r, 10 + 3 * r, 8 - 3 * r, 12 - r][j - 1];
    assert(Math.abs(12 * (b.energy - a.energy) - expected) < 1e-12);
  }
}

for (const mode of ['free', 'select', 'clamp']) {
  const v = visits(mode, 64);
  for (const [i, x] of v.entries()) {
    assert(x.loss >= 0n && x.loss * 10n ** 20n < unit);
    if (i) {
      for (const k of ['blank', 'erased', 'open', 'direct', 'seated', 'excluded']) {
        assert(x[k] >= v[i - 1][k]);
      }
    }
    if (mode !== 'select') assert.equal(x.excluded, 0n);
    if (mode !== 'free') assert.equal(x.open, 0n);
  }
  assert(v[2].direct * 324n <= unit && (v[2].direct + v[2].loss) * 324n >= unit);
  const x = v[16], exits = x.blank + x.erased + x.open + x.seated + x.direct;
  const sealed = x.seated + x.direct;
  data[mode] = {
    exits: approx(exits),
    sealed: approx(sealed),
    fraction: Number(sealed) / Number(exits),
    direct: approx(x.direct),
  };
}
for (const s of [2395, 2139]) {
  const v = survival(s, 68);
  for (const [i, x] of v.entries()) {
    assert(x.loss >= 0n && x.loss * 10n ** 20n < unit);
    if (i) {
      assert(x.gone >= v[i - 1].gone);
      assert(x.closed <= v[i - 1].closed);
    }
  }
  data[s] = [1, 8, 16, 32, 68].map((i) => 1 - approx(v[i].gone));
}

// Check the general two-level bound against every live coordinate on
// the small strip, with its actual transition weights.
const prices = [lifetime(false), lifetime(true)];
for (const s of states.keys()) {
  for (let j = 0; j < 12; j++) {
    if (bit(s, j)) {
      const { open, closed, A, B } = prices[Number(j >= 4 && j < 8)];
      // Round only after constructing the potential, not each increment.
      const elapsed = 18;

      const C = 1 / approx(A), O = (1 + C) / approx(B);
      assert(O <= open && O + C <= closed);
      const price = (t) => bit(t, j) ? O + ((states[t].mobile >> j) & 1 ? 0 : C) : 0;
      let drift = 0;
      for (const e of kernel[s].flips) drift += probability(e.weight) * (price(s) - price(e.to));
      assert(drift * elapsed >= 1 - 1e-10);
    }
  }
}
for (const [d, k, scale] of [[16, 15, 3500], [16, 16, 16000], [32, 31, 2700000], [32, 32, 12000000]]) {
  const [n, b] = chainBound(2 * d, (6 * d + 6) * d / 16, k);
  assert(n > 0n && n * BigInt(scale) < b);
}

// The input to the public viewer is restricted to sizes. No alternate
// source of timing, slip labels or thermal weights goes to the reader.
assert.deepEqual([9, 14, 21, 22, 28, 29, 30, 36].map((i) => opening[i]), [
  90,
  346,
  2394,
  2395,
  2139,
  2137,
  2169,
  3188,
]);
assert.equal(seconds(opening.findIndex((s, i) => i > 28 && !bit(s, 11))), 700);
assert.equal(seconds(opening.findIndex((s, i) => i > 28 && (states[s].mobile & 2048))), 220);
assert(kernel[2395].edges.some((e) => e.code === -1));
for (const lead of [false, true]) {
  const observations = ideal(lead);
  for (const { i, paths } of observations) {
    assert(paths.some((p) => p.every((s, k) => s === opening[first + k])));
    if (i === 21) assert.deepEqual(choices(paths, i), [8, 9, 10, 11]);
    if (i === 28) {
      for (const p of paths) {
        const j = change(p, 21);
        assert.equal(change(p, 14), change(p, i));
        assert(bit(p.at(-1), j) && !(states[p.at(-1)].mobile & (1 << j)));
      }
    }
    if (i === 28 || i === 29) {
      assert.deepEqual(choices(paths, 21), [9, 11]);
      assert.equal(paths.length, i === 28 ? 8 : 16);
    }
  }
  const paths = observations.at(-1).paths;
  assert.deepEqual(choices(paths, 21), lead ? [11] : [9, 11]);
  assert.deepEqual(choices(paths, 14), [8, 10]);
  assert.equal(paths.length, lead ? 4 : 8);
  for (const p of paths) {
    assert(p.every((s) => !states[s].bands));
    const mark = change(p, 21), empty = mark === 11 ? 9 : 11;
    assert.equal(change(p, 30), empty - 4);
    assert.equal(p.at(-1) & 2560, 1 << mark);
    assert.equal(states[p.at(-1)].mobile & 2560, 1 << empty);
    const mount = (a) => a.slice(1, 29 - first).reduce(settle, reference);
    const twin = p.map((s, k) => k + first >= 14 && k + first < 28 ? s ^ 1280 : s);
    assert(paths.some((t) => t.every((s, k) => s === twin[k])));
    assert.deepEqual(mount(p), mount(twin));
    // A different visitor can already have vanished without any
    // difference in the surviving specimen or the remaining suffix.
    assert(
      paths.some((t) =>
        change(t, 14) !== change(p, 14) && p.slice(28 - first).every((s, k) => s === t[28 - first + k])
      ),
    );
  }
  data[lead ? 'freeFilm' : 'heldFilm'] = paths.map((p) => p.filter((s, k) => !k || s !== p[k - 1]));
}

for (const rec of ['optical', 'rows+bonds', 'gates']) {
  const { paths } = experiment('fossil', rec);
  assert.equal(paths.length, rec === 'gates' ? 2 : 8);
  for (const p of paths) {
    assert.deepEqual(p.map(ledger), circuit.map(ledger));
    assert.deepEqual(p.map((s) => states[s].energy12), [122, 110, 102, 92, 102, 110, 122]);
    assert(p.every((s) => !bit(s, 5) && !bit(s, 7)));
    assert.deepEqual(p.slice(1).reduce(settle, flat), flat);
  }
}
const follow = (s, codes) =>
  codes.map((i) => {
    const heat = cost(s, i);
    assert(heat !== undefined);
    s ^= 1 << i;
    return [heat, states[s].contacts, states[s].mobile & 2560];
  });
assert.deepEqual(follow(602, [0, 4, 4, 0]), [[34, 6, 0], [17, 8, 0], [-17, 6, 0], [-34, 3, 0]]);
assert.deepEqual(follow(2138, [0, 4, 4, 0]), [[34, 6, 0], [23, 8, 0], [-23, 6, 0], [-34, 3, 0]]);
assert.deepEqual(follow(602, [7]), [[19, 5, 2048]]);
assert.deepEqual(follow(2138, [7]), [[43, 7, 2048]]);
// Keep both possible marks shut throughout. Check the whole component,
// including the charge for a common change, against its reflected copy.
const protectedPairs = new Set([602]);
let screenedEdges = 0, thermal = 0;
for (const a of protectedPairs) {
  const b = a ^ 2560;
  const safe = (s) => kernel[s].flips.filter((e) => !(states[e.to].mobile & 2560));
  assert.equal(states[a].large, states[b].large);
  assert.equal(states[a].contacts, states[b].contacts);
  assert.equal(a & 160, 0);
  assert.equal(b & 160, 0);
  assert.deepEqual(safe(a).map((e) => e.code), safe(b).map((e) => e.code));
  for (const e of safe(a)) {
    screenedEdges++;
    if (e.heat12 !== cost(b, e.code)) {
      assert.notEqual(a, 602);
      thermal++;
    }
    protectedPairs.add(e.to);
  }
}
assert.deepEqual([protectedPairs.size, screenedEdges, thermal], [63, 272, 64]);
// Local heat at 11 during erasure separates the marks, total heat does not.
for (const j of [9, 11]) {
  const erase = follow(90 + (1 << j), [8, j, 8]);
  assert.deepEqual(erase.map((x) => x[0]), [10, 8, 12]);
}

// The wider-strip calculation counts only histories with a quiet exterior.
// On the first strip check every rate against the actual kernel.
for (const s of states.keys()) {
  const row = rates(4, Uint8Array.from({ length: 12 }, (_, j) => bit(s, j)));
  const law = new Map(kernel[s].edges.map((e) => [e.code, probability(e.weight)]));
  for (let j = 0; j < 12; j++) assert(Math.abs(row.rates[j] - (law.get(j) ?? 0)) < 1e-15);
  assert(Math.abs(row.hold - (law.get(-1) ?? 0)) < 1e-15);
}
const sel = visits('select', 18)[18];
assert(Math.abs(quiet(4, true, true) - approx(sel.direct + sel.seated)) < 1e-15);
// Two stages with at most L competing addresses, M/2 attempts each.
// Bound exp(-L/2) from above and the product of the two acceptances from below.
for (const [L, cost, millionths] of [[5, 6, 24000], [2, 78, 1300], [12, 6, 4900], [12, 78, 90]]) {
  const step = unit - 18n * edge(9 * L, 18)[1];
  assert(18n * edge(cost, 18)[0] * step ** 2n * 1000000n > BigInt(millionths * L * L) * unit ** 3n);
}
data.exterior = {};
for (const w of [4, 8, 16, 32, 128, 1024, 4096]) {
  const { start, i, j } = prepare(w, true);
  const used = new Set([i, j, j - 1, j - w, i - w]);
  let groups = 0;
  for (let c = 2; c <= w - 6; c += 4) {
    groups++;
    const k = i + c;
    for (const x of [k - 1, k, k + 1, k - w - 1, k - w]) {
      assert(!used.has(x));
      used.add(x);
    }
    assert.deepEqual([k - 1, k, k + 1, k - w - 1, k - w].map((x) => start[x]), [0, 0, 0, 0, 1]);
  }
  assert.equal(groups, w / 4 - 1);
  data.exterior[w] = [];
  for (const write of [true, false]) {
    const [n, d] = few(w, 1, write), x = quiet(w, true, write), y = quiet(w, false, write);
    assert(x > 0 && x <= Number(n) / Number(d));
    assert(y > (write ? .0049 : .00009));
    data.exterior[w].push(x, y);
  }
}
// Empty a stretch of a rim one site at a time. The last large site
// cannot shrink. Retrace the whole route from that single survivor.
for (const d of [2, 4, 8, 16, 32]) {
  const w = 2 * d, s = new Uint8Array(3 * w);
  s.fill(1, 0, d + 1);
  const flip = (i) => {
    assert(rates(w, s).rates[i] > 0);
    s[i] ^= 1;
  };
  for (let j = 0; j < d; j++) flip(j);
  assert.equal(rates(w, s).rates[d], 0);
  assert.equal(s.indexOf(1), d);
  for (let j = d - 1; j >= 0; j--) flip(j);
  assert(s.slice(0, d + 1).every(Boolean));
}
console.log(JSON.stringify(data));
