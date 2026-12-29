// Read the finite tables printed by Returns.lean. Compare every state,
// including those outside both admissions, then compare the complete paths.
import assert from 'node:assert/strict';
import { experiment } from '../parley/strip.mjs';
import { kernel, states } from '../site/material.js';
import { ledger, observe } from '../site/studies/returns.js';

const output = await new Response(Deno.stdin.readable).text();
const table = output.trim().split('\n').map((line) => {
  if (!line.startsWith('[')) throw Error(output || 'Missing Lean output');
  return JSON.parse(line);
});
assert.equal(table.length, states.length + 8 + 4);
let flips = 0;
for (const [s, state] of states.entries()) {
  const [index, n, h, a, b, d, order, two, three, ...rest] = table[s];
  assert.equal(index, s);
  assert.deepEqual([n, h], [state.large, state.contacts]);
  assert.equal(observe(s, 'optical'), n + ':' + h);
  assert.deepEqual({ rows: rest.slice(0, 3), h: a, v: b, d }, ledger(s));
  assert.equal(order, Number(state.crystal));
  assert.equal(two, Number((s & 0x600) === 0x200));
  assert.equal(three, Number((s & 0x700) === 0x200));
  const next = rest.slice(3);
  assert.deepEqual(next, kernel[s].flips.map((e) => e.to));
  flips += next.length;
}
const paths = table.slice(states.length);
assert.deepEqual(paths.slice(0, 8).sort(), experiment('astra', 'optical').paths.sort());
assert.deepEqual(paths.slice(8).sort(), experiment('astra', 'rows+bonds').paths.sort());
console.log(`Lean and JS agree on ${states.length} states, ${flips} flips and both sets of returns.`);
