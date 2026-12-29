import assert from 'node:assert/strict';
import { depths, replay, shuffle } from '../site/studies/shuffle.js';
import { family } from '../site/studies/orders.js';
import { offer } from '../site/material.js';

// Check each tick by searching through all enclosing intervals explicitly.
function slowDepths({ w, h, codes }) {
  const m = w * h;
  return Array.from(codes, (i, t) => {
    if (i >= m) return 0;
    for (let len = codes.length; len >= 1; len /= 2) {
      const lo = t - t % len;
      let clean = true;
      for (let j = lo; j < lo + len; j++) {
        const x = codes[j];
        if (j === t || x >= m) continue;
        const dx = Math.abs(x % w - i % w), dy = Math.abs(Math.floor(i / w) - Math.floor(x / w));
        if (Math.min(dx, w - dx) <= 2 && dy <= 2) clean = false;
      }
      if (clean) return Math.log2(codes.length / len);
    }
    throw Error('No singleton');
  });
}

// Independent recomputation of all spins, gates, absolute readings,
// energies and acceptance decisions. No delta updates.
function inspect({ w, h, codes, thresholds, start }, b, gates) {
  const m = w * h, readings = [], spin = start.slice(), moves = [];
  function state() {
    const counts = Array(m / b).fill(0), mask = Array(m).fill(false);
    let H = 0, V = 0, D = 0, N = 0, B = 0;
    for (let i = 0; i < m; i++) {
      const j = i % w === w - 1 ? i - w + 1 : i + 1;
      N += spin[i];
      counts[Math.floor(i / b)] += spin[i];
      B += (2 * spin[i] - 1) * ((i % w + Math.floor(i / w)) % 2 ? -1 : 1);
      H += spin[i] === spin[j];
      mask[i] ||= !!spin[j];
      mask[j] ||= !!spin[i];
      if (i + w < m) {
        V += spin[i] === spin[i + w];
        D += spin[i] === spin[j + w];
        mask[i] ||= !!spin[i + w];
        mask[i + w] ||= !!spin[i];
      }
    }
    return { E: H + V + D / 4 + N * (m - N) / m, obs: [counts, H, V, D, B, gates ? mask : []], mask };
  }
  let before = state();
  for (const [i, k] of codes.entries()) {
    let move = -1;
    if (k < m && before.mask[k]) {
      spin[k] ^= 1;
      const next = state();
      if (thresholds ? thresholds[i] < Math.exp((before.E - next.E) / 1.5) : next.E < before.E) {
        move = k;
        before = next;
      } else spin[k] ^= 1;
    } else if (k >= m) {
      const y = ((k - m) >> 1) * w;
      if (spin.slice(y, y + w).every(Boolean)) move = k;
    }
    moves.push(move);
    readings.push([...before.obs, move >= m ? move : -1]);
  }
  return { moves, spin, readings };
}

// Exercise both sides of the acceptance rule against the original strip.
// Each address is tried directly, including all six signed slides.
for (let s = 0; s < 4096; s++) {
  const start = Uint8Array.from({ length: 12 }, (_, i) => (s >> i) & 1);
  for (let k = 0; k < 18; k++) {
    const { acceptance } = offer(s, k);
    for (const cut of [0, .25, .75, 1 - 2 ** -53]) {
      const tape = { w: 4, h: 3, start, codes: [k], thresholds: [cut] };
      assert.equal(replay(tape, 4, true).moves[0], cut < acceptance ? k : -1);
    }
  }
}

// Exercise the general exchange calculation on overlapping neighbourhoods.
// Use sweeps, blocked moves and explicit thresholds as test inputs.
let groups = 0;
for (const [w, h] of [[4, 3], [12, 5], [64, 2], [192, 3], [512, 3]]) {
  const m = w * h, length = 2 ** Math.floor(Math.log2(m + 2 * h));
  const order = [];
  for (let offset = 0; offset < 4; offset++) {
    for (let i = offset; i < m; i += 4) order.push(i);
  }
  for (const mask of [false, true]) {
    const x = {
      w,
      h,
      start: Uint8Array.from({ length: m }, (_, i) => +(i < w || i % 5 < 3)),
      codes: Uint32Array.from({ length }, (_, i) => i % 16 === 0 ? m + (i >> 4) % (2 * h) : order[i]),
      thresholds: Float64Array.from({ length }, (_, i) => [0, .75, .25, 1 - 2 ** -53][i % 4]),
    };
    const { a, checked } = shuffle(x, w, mask);
    assert.ok(checked);
    assert.deepEqual([...depths(x.codes, w, h)], slowDepths(x));
    const before = inspect(x, w, mask);
    assert.deepEqual(before.moves, a.moves);
    const codes = x.codes.slice();
    for (const g of a.groups.values()) {
      if (g.length >= 2) groups++;
      for (let i = 0; i < g.length; i++) codes[g[i]] = x.codes[g[(i + 1) % g.length]];
    }
    const after = inspect({ ...x, codes }, w, mask);
    assert.deepEqual(before.readings, after.readings);
    assert.deepEqual(before.spin, after.spin);
    const check = replay({ ...x, codes }, w, mask);
    assert.deepEqual(check.groups, a.groups);
    assert.deepEqual(check.moves, after.moves);
  }
}
assert.ok(groups > 5);

// Independent lexicographic enumeration. Compare *all* 8! orders against
// absolute readings, including the gates, without using the rank algorithm.
function* permutations(items) {
  if (items.length === 0) yield [];
  for (const i of items) {
    for (const tail of permutations(items.filter((item) => item !== i))) yield [i, ...tail];
  }
}
const all = family(32, 32);
const reference = all.history(0n);
const meter = inspect(reference, 32, true);
const pairs = family(32, 16), single = family(32, 1);
let total = 0n, paired = 0n;
for (const codes of permutations([33, 37, 41, 45, 49, 53, 57, 61])) {
  const trial = all.history(total++);
  assert.deepEqual([...trial.codes], codes);
  const result = inspect(trial, 32, true);
  assert.deepEqual(result.moves, codes);
  assert.deepEqual(result.spin, meter.spin);
  assert.deepEqual(result.readings, meter.readings);
  if (codes.slice(0, 4).every((i) => i < 48)) {
    assert.deepEqual([...pairs.history(paired++).codes], codes);
    assert.deepEqual(inspect(trial, 16, true).readings, inspect(reference, 16, true).readings);
  }
}
assert.deepEqual([total, paired], [40320n, 576n]);
assert.deepEqual([all.count, pairs.count, single.count], [total, paired, 1n]);
assert.deepEqual([all.bits, pairs.bits, single.bits], [16, 10, 0]);
for (const rank of [-1n, total, 1.5, 0]) assert.throws(() => all.history(rank), RangeError);
assert.throws(() => family(32, 3), RangeError);
assert.throws(() => replay({ ...reference, codes: [33, 33] }, 32, true), /decision/);
assert.throws(() => replay({ ...reference, codes: [96] }, 32, true), /Blocked/);

for (const w of [16, 32, 512, 4096, 16384, 65536]) {
  for (const b of new Set([1, 8, 16, w])) {
    const f = family(w, b);
    if (w === 4096 && b === w) assert.equal(f.bits, 8770);
    const first = replay(f.history(0n), b, true);
    for (const r of new Set([0n, f.count / 3n, f.count - 1n])) {
      const trial = f.history(r);
      const { a, checked, bits } = shuffle(trial, b, true);
      assert.ok(checked);
      assert.equal(a.eligible, f.steps);
      assert.deepEqual(a.film, first.film);
      assert.deepEqual(a.end, first.end);
      assert.ok(
        Math.abs(
          bits - Math.log2(Number(f.count >> BigInt(Math.max(0, f.bits - 52)))) -
            Math.max(0, f.bits - 52),
        ) < 1e-6,
      );
    }
  }
}
console.log(
  'All 40,320 histories checked. Two bins retain 576. Ranked replays through width 65,536 agree.',
);
