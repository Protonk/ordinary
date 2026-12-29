// Read the finite tables printed by Returns.lean. Compare every state,
// including those outside both admissions, then compare the complete paths.
import assert from 'node:assert/strict';
import { experiment } from '../parley/strip.mjs';
import { bit, kernel, states } from '../site/material.js';
import { flat, settle } from '../site/lead.js';
import { ledger, observe } from '../site/studies/returns.js';

const output = await new Response(Deno.stdin.readable).text();
const table = output.trim().split('\n').map((line) => {
  if (!line.startsWith('[')) throw Error(output || 'Missing Lean output');
  return JSON.parse(line);
});
assert.equal(table.length, states.length + 8 + 4 + 8 + 8);
let flips = 0;
for (const [s, state] of states.entries()) {
  const [index, n, h, a, b, d, order, two, three, five, seven, ...rest] = table[s];
  assert.equal(index, s);
  assert.deepEqual([n, h], [state.large, state.contacts]);
  assert.equal(observe(s, 'optical'), n + ':' + h);
  assert.deepEqual({ rows: rest.slice(0, 3), h: a, v: b, d }, ledger(s));
  assert.equal(order, Number(state.crystal));
  assert.equal(two, Number((s & 0x600) === 0x200));
  assert.equal(three, Number((s & 0x700) === 0x200));
  assert.deepEqual([five, seven], [bit(s, 5), bit(s, 7)]);
  assert.deepEqual(rest.slice(3, 15), Array.from({ length: 12 }, (_, i) => bit(state.mobile, i)));
  const next = rest.slice(15);
  assert.deepEqual(next, kernel[s].flips.map((e) => e.to));
  flips += next.length;
}
const paths = table.slice(states.length);
assert.deepEqual(paths.slice(0, 8).sort(), experiment('astra', 'optical').paths.sort());
assert.deepEqual(paths.slice(8, 12).sort(), experiment('astra', 'rows+bonds').paths.sort());
const trips = paths.slice(12, 20);
for (const [n, start, ...p] of trips) {
  assert(Number.isSafeInteger(n));
  assert.equal(start, 347);
  assert.equal(p.at(-1), start);
  let s = start;
  for (const t of p) {
    assert(kernel[s].flips.some((e) => e.to === t));
    s = t;
  }
  const q = p.reduce(settle, flat);
  assert.equal(q.n << BigInt(1 + 5 * p.length - q.p), BigInt(n));
}
assert.deepEqual(trips.map((row) => row[0]), [
  0,
  0,
  0,
  33524016696639,
  59519,
  0,
  56149183,
  169863458540863,
]);
const fossils = paths.slice(20).sort();
assert.deepEqual(fossils, experiment('fossil', 'optical').paths.sort());
assert.deepEqual(fossils, experiment('fossil', 'rows+bonds').paths.sort());
assert.deepEqual(
  fossils.filter((p) => p[1] === 346 && p[5] === 346),
  experiment('fossil', 'gates').paths.sort(),
);
console.log(
  `Lean and JS agree on ${states.length} states, ${flips} flips, the earlier returns and all eight fossil circuits.`,
);
