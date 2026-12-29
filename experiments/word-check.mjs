// Compare the statements' concrete paths to the actual strip.
import assert from 'node:assert/strict';
import { kernel, states } from '../site/material.js';
const paths = JSON.parse(await new Response(Deno.stdin.readable).text());
assert.equal(paths.length, 12);
for (const [k, path] of paths.entries()) {
  const long = k < 8;
  const b = long ? k >> 2 : (k - 8) >> 1;
  const a = long ? (k >> 1) % 2 : k % 2;
  assert.equal(path.length, long ? 6 : 5);
  let x = 819;
  for (const row of path) {
    const y = row[0], s = states[y];
    assert.ok(kernel[x].flips.some((e) => e.to === y));
    assert.deepEqual(row, [y, s.large, 6 + s.bragg / 2, s.contacts, s.energy12]);
    x = y;
  }
  assert.equal(+path.slice(0, 4).some(([y]) => states[y].flow), a);
  assert.equal(Math.floor(path[2][4] / 6) % 2, b);
}
console.log('Rocq kernel replay passed. All twelve paths agree with the JS strip.');
