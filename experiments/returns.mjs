import { experiment } from '../parley/strip.mjs';
import assert from 'node:assert/strict';
import { moves, offer, states } from '../site/material.js';
import {
  astra,
  bridges,
  count,
  ledger,
  observe,
  rates,
  start,
  trace,
  transfer,
} from '../site/studies/returns.js';

for (const [s, a] of states.entries()) {
  const m = ledger(s);
  assert.equal(m.h + m.v + m.d / 4, a.bonds);
  assert.equal(m.rows.reduce((x, y) => x + y), a.large);
  assert.equal(observe(s, 'optical'), a.large + ':' + (m.h + m.v));
  assert.deepEqual(m.rows.map((n) => n === 4), [1, 2, 4].map((b) => !!(b & a.bands)));
}

const base = trace([[false, false]]);
assert.equal(states[122].energy === states[634].energy, false);
assert.notEqual(states[250].energy, states[634].energy);
assert.ok(moves[122].includes(378) && moves[378].includes(start));
for (const a of [true, false]) {
  for (const b of [true, false]) {
    const p = trace([[a, b]]);
    assert.deepEqual(p.map((s) => observe(s, 'ledger')), base.map((s) => observe(s, 'ledger')));
    assert.deepEqual(p.map((s) => states[s].crystal), [false, a, false, true, false, b, false]);
    assert.deepEqual(p.map((s) => states[s].flow), [false, false, true, true, true, false, false]);
    p.slice(1).forEach((s, j) => {
      assert.ok(moves[p[j]].includes(s));
      assert.equal(
        offer(p[j], Math.log2(p[j] ^ s)).acceptance,
        offer(base[j], Math.log2(base[j] ^ base[j + 1])).acceptance,
      );
    });
  }
}

// Independently sum all two-flip bridges by changing the order of the
// two flips (or choosing a different return site), using no path groups.
for (const c of ['light', 'energy', 'ledger', 'resolved']) {
  const result = rates(c);
  let weight = 0, entropy = 0, logCount = 0;
  const obs = states.map((_, i) => observe(i, c));
  const trans = moves.map((ms, s) =>
    new Map(
      ms.filter((x) => x !== s).map(
        (x) => [x, Math.exp(Math.min(0, (states[s].energy - states[x].energy) / 1.5)) / 18],
      ),
    )
  );
  for (let s = 1; s < 4096; s++) {
    const mu = Math.exp(-states[s].energy / 1.5);
    weight += mu;
    for (const [x, p] of trans[s]) {
      for (const [z, q] of trans[x]) {
        let w = 0, n = 0;
        for (const y of s === z ? trans[s].keys() : [x, z ^ x ^ s]) {
          if (obs[y] === obs[x] && trans[s].has(y) && trans[y].has(z)) {
            w += trans[s].get(y) * trans[y].get(z);
            n++;
          }
        }
        entropy += mu * p * q * Math.log2(w / (p * q)) / 2;
        logCount += mu * p * q * Math.log2(n) / 2;
      }
    }
  }
  assert.ok(Math.abs(entropy / weight - result.entropy) < 1e-12);
  assert.ok(Math.abs(logCount / weight - result.logCount) < 1e-12);
  console.log(c, bridges(base, c), result);
}
for (let k = 1; k <= 14; k++) {
  assert.equal(bridges(trace(Array(k).fill([true, true])), 'ledger'), 4n ** BigInt(k));
}
assert.equal(bridges(base, 'light'), 596n);
assert.equal(bridges(base, 'energy'), 5n);
assert.equal(bridges(base, 'resolved'), 1n);

// Exact Boolean-lattice walk count on small classes. Each hole toggles
// an outside-row, even-column site with a large backing neighbour.
for (let q = 2; q <= 9; q++) {
  for (let j = 0; j < q; j++) {
    for (let r = 0; r < 5; r++) {
      let paths = new Map([[0, 1n]]);
      for (
        const up of [
          ...Array(j).fill(true),
          ...Array(r).fill([true, false]).flat(),
          ...Array(j).fill(false),
        ]
      ) {
        const next = new Map();
        for (const [s, n] of paths) {
          for (let bit = 1; bit < 2 ** q; bit *= 2) {
            if (!!(s & bit) !== up) {
              const y = s ^ bit;
              next.set(y, (next.get(y) ?? 0n) + n);
            }
          }
        }
        paths = next;
      }
      assert.equal(paths.get(0), count(q, j, r));
    }
  }
}

const addresses = [[10, 7, 7, 9, 10, 9], [9, 7, 7, 10, 9, 10]];
for (const [i, route] of astra.entries()) {
  assert.equal(route.findIndex((x) => states[x].crystal), i === 0 ? 5 : 1);
  assert.deepEqual(route.map((s) => states[s].bands), [0, 0, 2, 0, 0, 0, 0]);
  assert.deepEqual(route.map((s) => ledger(s)), astra[0].map((s) => ledger(s)));
  for (const [t, k] of addresses[i].entries()) {
    const step = offer(route[t], k);
    assert.ok(step.acceptance > 0);
    assert.equal(step.to, route[t + 1]);
    assert.equal(step.cost, offer(astra[0][t], addresses[0][t]).cost);
  }
}
assert.equal(states[1146].mobile ^ states[634].mobile, 1 << 11);
const rankOne = { starts: [122, 632, 1144], rows: [[4, 2, 2], [2, 1, 1], [2, 1, 1]] };
assert.deepEqual(transfer('energy'), rankOne);
assert.deepEqual(transfer('band'), rankOne);
assert.deepEqual(transfer('row'), { starts: [122], rows: [[4]] });
assert.deepEqual(transfer('ledger'), { starts: [122], rows: [[1]] });
for (let k = 1; k <= 12; k++) {
  const path = [122, ...Array(k).fill(astra[0].slice(1)).flat()];
  assert.equal(bridges(path, 'energy'), 4n * 6n ** BigInt(k - 1));
}
console.log('Astra Dot • the intermediate boundary states are', rankOne.starts);

// Astra's early ordered state recurs after the excursion. First-hit
// agreement alone would miss the difference between two and three visits.
const four = experiment('astra', 'rows+bonds');
assert.deepEqual(four.paths.map((p) => p.flatMap((s, t) => states[s].crystal ? [t] : [])), [
  [1, 3],
  [1, 3, 5],
  [],
  [5],
]);
assert.ok(four.paths.every((p) => p[4] === 1658));
// Reflection across columns 1 and 3 fixes 122 and exchanges 8 with 10
// in the last row. Only the diagonal part of the ledger can change.
const mirror = (s) => (s & 0xaaa) | ((s & 0x111) << 2) | ((s & 0x444) >> 2);
const eight = experiment('astra', 'optical');
const reflected = four.paths.map((p) => p.map(mirror));
assert.deepEqual(eight.paths.toSorted(), [...four.paths, ...reflected].toSorted());
assert.equal(bridges(astra[0], 'optical'), 8n);
assert.equal(bridges(base, 'optical'), BigInt(experiment('home', 'optical').paths.length));
const withoutDiagonal = (s) => {
  const { rows, h, v } = ledger(s);
  return [rows, h, v, states[s].bands];
};
for (const p of eight.paths) {
  assert.deepEqual(p.map(withoutDiagonal), astra[0].map(withoutDiagonal));
  assert.equal(ledger(p[4]).d, p[4] === 1658 ? 6 : 4);
}
const silent = [122, 378, 506, 378, 890, 378, 122];
assert.ok(eight.paths.some((p) => p.every((s, i) => s === silent[i])));
assert.equal(silent.findIndex((s) => states[s].crystal), -1);
assert.equal(silent.findIndex((s) => (s & 0x600) === 0x200), 4);
assert.equal(silent.findIndex((s) => (s & 0x700) === 0x200), -1);
assert.equal(experiment('astra', 'strain').paths.length, 973);
assert.equal(experiment('home', 'gates').paths.length, 4);
