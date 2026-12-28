import assert from 'node:assert/strict';
import { moves, states } from '../site/material.js';
import { act, energy, reach, ring, walk } from '../site/studies/crossing.js';

assert.ok(!moves[1].includes(5));
for (const [s, x] of [[1, 3], [3, 7], [7, 5]]) assert.ok(moves[s].includes(x));

// Independently compute shortest paths to the far site with intermediates restored.
for (let d = 1; d <= 12; d++) {
  let s = 1;
  for (const i of reach(d)) {
    assert.ok(s & (5 << (i - 1)));
    s ^= 1 << i;
  }
  assert.equal(s, 1 + (1 << d));
  const queue = [1], distance = new Map([[1, 0]]);
  for (const x of queue) {
    if (x === s) break;
    for (let i = 0; i <= d; i++) {
      if (x & ((1 << (i + 1)) | ((1 << i) >> 1))) {
        const y = x ^ (1 << i);
        if (!distance.has(y)) {
          queue.push(y);
          distance.set(y, 1 + distance.get(x));
        }
      }
    }
  }
  assert.equal(distance.get(s), 2 * d - 1);
}
for (const [j, J] of [[1, 1], [4, 1], [5, .25], [6, 0]]) {
  const first = 4095 ^ 1 ^ (1 << j);
  const path = [first, first ^ 1, 4095, 4094, first];
  const E = path.map((s) => Math.round(12 * states[s].energy));
  for (let k = 1; k < 5; k++) assert.ok(moves[path[k - 1]].includes(path[k]));
  assert.equal(E[1] - E[0] + E[3] - E[2], -24 * J + 2);
  if (j === 1) assert.equal(E[1], E[3]);
}

for (let w = 4; w <= 24; w += 2) {
  for (const held of [true, false]) {
    const length = w * (w - 1) * (held ? 1 : 3);
    const a = ring(w), b = ring(w);
    if (held) {
      a.gate.fill(1);
      b.gate.fill(1);
    }
    const origin = structuredClone(a);
    const left = walk(w, length, 1, held), right = walk(w, length, -1, held);
    for (let t = 0; t < length; t++) {
      act(a, ...left.path[t]);
      act(b, ...right.path[t]);
      assert.equal(energy(a), energy(b));
      if (held) assert.equal(energy(a), energy(origin));
      if (w === 4) {
        const s = a.gate.reduce((s, g, i) => s + g * (16 << i), 15);
        const coupling = a.gate.reduce(
          (z, g, i) => z + g * (Number(!!a.tag[i]) + Number(!!a.tag[(i + 1) % w])),
          0,
        );
        assert.ok(Math.abs(energy(a) - states[s].energy + coupling / 2) < 1e-11);
        for (const dir of [-1, 1]) {
          const trial = walk(w, t + 1, dir, held);
          assert.deepEqual(trial.tag, dir === 1 ? a.tag : b.tag);
        }
      }
      let moment = 0;
      for (let i = 0; i < w; i++) {
        const dn = Number(!!a.tag[i]) - Number(i > 0);
        assert.equal(dn, a.current[(i + w - 1) % w] - a.current[i]);
        moment += i * dn;
      }
      assert.equal(a.current.reduce((x, y) => x + y), moment + w * a.current[w - 1]);
    }
    for (const [x, d] of [[a, -1], [b, 1]]) {
      assert.deepEqual(x.tag, origin.tag);
      assert.deepEqual(x.gate, origin.gate);
      assert.ok(x.displacement.slice(1).every((z) => z === w * d));
      assert.ok(x.current.every((z) => z === d * (w - 1)));
    }
    for (const event of left.path.toReversed()) act(a, ...event);
    assert.deepEqual(a, origin);
  }
}
console.log(
  'Line minima through distance 12, three heat transactions and winding through width 24 verified.',
);

for (let k = 1; k <= 7; k++) {
  let paths = 0;
  for (let word = 0; word < 2 ** (2 * k); word++) {
    if (word.toString(2).split('1').length !== k + 1) continue;
    paths++;
    const a = ring(6);
    a.gate.fill(1);
    const start = structuredClone(a);
    for (let i = 0; i < 2 * k; i++) {
      const hole = a.tag.indexOf(0);
      act(a, (word >> i) & 1 ? hole : (hole + 5) % 6, true);
      assert.equal(energy(a), energy(start));
    }
    assert.deepEqual(a, start);
  }
  assert.ok(paths >= 2 ** (2 * k) / (2 * k + 1));
}
