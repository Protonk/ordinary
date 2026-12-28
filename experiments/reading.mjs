// deno run experiments/reading.mjs  or  node experiments/reading.mjs
import assert from 'node:assert/strict';
import { choices, offer, states, temperature } from '../site/material.js';
import { filter, forecast, matches, one, p, q, y, zero } from '../site/studies/reading.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 2e-13, a + ' != ' + b);
const ids = states.map((_, s) => s);
assert.equal(choices, 18);
assert.equal(temperature, 1.5);

// Derive an independent key. Count disagreements by bit rotations and XOR.
// Recover a gate by asking the actual kernel whether that move can occur.
function key(s) {
  const pop = (x) => x.toString(2).split('1').length - 1;
  const r = (s >> 1 & 0x777) | (s & 0x111) << 3;
  const h = 12 - pop(r ^ s);
  const v = 8 - pop((s >> 4 ^ s) & 255);
  const d = 8 - pop((r >> 4 ^ s) & 255);
  let gates = 0;
  for (let j = 0; j < 12; j++) if (offer(s, j).acceptance) gates += 1 << j;
  return [pop(s & 15), pop(s & 240), pop(s >> 8), h, v, d, gates].join(',');
}
const labels = ids.map(key);
assert.equal(labels[p], '2,1,1,6,5,5,3071');
assert.equal(labels[y], '3,1,1,6,4,4,3071');
near(states[p].energy - states[y].energy, 1);
near(states[p].energy, states[q].energy);

for (const extra of [false, true]) {
  const same = (s, t) =>
    labels[s] === labels[t] &&
    (!extra || Math.abs(states[s].bragg) === Math.abs(states[t].bragg));
  for (const t of new Set([...zero, ...one, 285, 1048, 276])) {
    for (const s of ids) assert.equal(matches(s, t, extra), same(s, t));
  }
  assert.deepEqual(ids.filter((s) => same(s, p)), [p, q]);
  // Independently expand individual paths without merging after each reading.
  // Audit gates, uphill factors and the two singling-out prefixes.
  const paths = (from, word) => {
    const survivors = [];
    function step(s, j) {
      if (j === word.length) {
        survivors.push(s);
        return;
      }
      const t = word[j];
      assert.equal(Math.abs(states[t].large - states[s].large), 1);
      for (let i = 0; i < choices; ++i) {
        const { to, acceptance } = offer(s, i);
        if (!acceptance || !same(to, t)) continue;
        near(acceptance, Math.min(1, Math.exp((states[s].energy - states[t].energy) / temperature)));
        step(to, j + 1);
      }
    }
    step(from, 0);
    return survivors.sort((a, b) => a - b);
  };
  const diagonal = extra ? 2 : 4;
  for (const s of [p, q]) {
    assert.deepEqual(paths(s, [y]), s === p ? [286] : [1051, 1053]);
    assert.deepEqual(paths(s, [285]).length > 0, s === p);
    assert.deepEqual(paths(s, [1048]).length > 0, s === q);
    assert.deepEqual(paths(s, [276, p]), [s]);
    assert.deepEqual(paths(s, zero), Array(s === p ? 1 : 16).fill(s));
    assert.deepEqual(paths(s, one), [
      ...Array(s === p ? diagonal : 1).fill(p),
      ...Array(s === q ? diagonal : 1).fill(q),
    ]);
    const initial = new Map([[s, 1n]]);
    assert.deepEqual(filter([y, p], extra, initial), new Map([[s, s === p ? 1n : 2n]]));
  }
  for (const known of [false, true]) {
    const ratios = [];
    for (let i = 0; i < 256; ++i) {
      const word = i.toString(2).padStart(8, '0');
      const { a, b, numerator, denominator } = forecast(word, extra, known);
      assert.equal(numerator, a + 2n * b);
      assert.equal(denominator, 18n * (a + b));
      const d = BigInt(diagonal);
      let x = known ? 0n : 1n, z = 1n;
      for (const bit of word) [x, z] = bit === '0' ? [x, 16n * z] : [d * x + z, x + d * z];
      assert.deepEqual([a, b], [x, z]);
      ratios.push({ x, z });
    }
    ratios.sort((a, b) => Number(a.x * b.z - b.x * a.z));
    for (let j = 1; j < ratios.length; ++j) {
      assert.ok(ratios[j].x * ratios[j - 1].z > ratios[j - 1].x * ratios[j].z);
    }
  }
  console.log(
    'Reading room, diagonal',
    diagonal,
    '· 256 distinct forecasts each from equilibrium and known q',
  );
}

// Crossover calculation. Integrate the two decays from their prepared
// components and verify the analytic maximum separation at t = ln 2.
for (const c of [1.01, 1.2, 1.5, 2, 3, 20]) {
  const x = (Math.sqrt(9 - 8 / c) - 1) / 2;
  const amplit = x / (2 * (x + 2));
  const slow = c * (1 - x), fast = c * (1 - x * x);
  for (const u of [1, 0.8, 0.5, 0.25, 0.01]) {
    const y = 1 + ((slow - 1) * u + (fast - 1) * u * u) / 2;
    near(y, 1 + amplit * (u * u - u));
    assert.ok(y + 1e-14 >= 1 - amplit / 4);
  }
}
