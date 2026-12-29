// Exhaust the actual desk's reader, including the questions it gave up.
import assert from 'node:assert/strict';
import { states } from '../site/material.js';
import { contract, offers, paths } from '../site/studies/parley.js';

for (const [rows, cols] of [[0, 1], [1, 0], [16, 2], [1, 8], [1.5, 2]]) {
  assert.throws(() => contract(rows, cols), RangeError);
}
for (let rows = 1; rows < 16; rows++) {
  for (let cols = 1; cols < 8; cols++) {
    const book = contract(rows, cols);
    for (const [i, path] of paths.entries()) {
      const tag = book.label(i);
      if (!(rows & (1 << i))) {
        assert.equal(tag, undefined);
        continue;
      }
      const hits = path.map((s) => states[s].crystal);
      for (const [q, expected] of [hits[1], hits[5], hits.includes(true)].entries()) {
        assert.equal(book.read(tag, q), cols & (1 << q) ? expected : undefined);
        for (const bad of [undefined, -1, String(tag), book.words]) {
          assert.equal(book.read(bad, q), undefined);
        }
      }
    }
  }
}
console.log(JSON.stringify([0, 1, 2].map((b) => offers(b).map(({ size, cols }) => [size, cols]))));
