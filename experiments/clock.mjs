import assert from 'node:assert/strict';
import {
  chain,
  checkCertificate,
  distribution,
  fromCertificate,
  makeCertificate,
  original,
  scale,
  small,
  totals,
  unit,
} from '../site/studies/clock.js';
import eight from '../site/studies/order-8.json' with { type: 'json' };
import twelve from '../site/studies/order-12.json' with { type: 'json' };

// Slow reference. Work directly on the two rows of the 8-site strip,
// storing both first-hit flags and the actual spin through every deadline.
// No reduction, no stopping before the deadline, ordinary floating point.
const states = Array.from({ length: 256 }, (_, s) => {
  const a = Array.from({ length: 8 }, (_, i) => (s >> i) & 1);
  const mean = a.reduce((x, y) => x + y, 0) / 8;
  const targets = [];
  let cost = 0, match = 0;
  for (const r of [0, 1]) {
    for (let k = 0; k < 4; k++) {
      const i = 4 * r + k, j = 4 * r + (k + 1) % 4;
      if (a[j] || a[4 * r + (k + 3) % 4] || a[i ^ 4]) targets.push(s ^ (1 << i));
      match += a[i] === (r + k) % 2;
      cost += (a[i] - mean) ** 2 + (a[i] === a[j]);
      if (r === 1) cost += (a[i] === a[k]) + .25 * (a[i] === a[(k + 3) % 4]);
    }
  }
  return { cost, f: (s & 15) === 15 || (s >> 4) === 15, c: match <= 2 || match >= 6, targets };
});
const P = states.map(({ targets, cost }, s) => {
  const row = targets.map((x) => [x, Math.min(1, Math.exp((cost - states[x].cost) / 1.5)) / 12]);
  row.push([s, 1 - row.reduce((v, x) => v + x[1], 0)]);
  return row;
});
function next(v) {
  const a = new Float64Array(v.length);
  for (let i = 0; i < v.length; i++) {
    if (v[i]) {
      const m = i >> 8;
      for (const [s, p] of P[i % 256]) {
        const { f, c } = states[s];
        let target = m;
        if (!m) target = f ? (c ? 5 : 1) : (c ? 2 : 0);
        if (m === 1 && c) target = 3;
        if (m === 2 && f) target = 4;
        a[256 * target + s] += p * v[i];
      }
    }
  }
  return a;
}
let v = new Float64Array(6 * 256);
v[23] = 1;
for (let n = 0; n <= 1000; n++) {
  if ([0, 1, 2, 3, 10, 32, 100, 1000].includes(n)) {
    for (const mark of [false, true]) {
      const g = chain(mark);
      const slow = g.nodes.map(() => 0);
      for (const [i, p] of v.entries()) {
        if (p) {
          const m = mark ? i >> 8 : 0, s = m >= 3 ? 0 : small.orbit[i % 256];
          const j = g.nodes.findIndex((x) => x.s === s && x.m === m);
          assert.ok(j >= 0);
          slow[j] += p;
        }
      }
      const fast = distribution(g, n);
      assert.ok(fast.loss >= 0n && fast.loss * 10n ** 20n < unit);
      slow.forEach((p, i) => assert.ok(Math.abs(Number(fast.v[i]) / Number(unit) - p) < 1e-12));
    }
  }
  v = next(v);
}

for (const [spec, cert, H, d] of [[small, eight, 498n, 92], [original, twelve, 609n, 1446]]) {
  const graph = chain(true, spec), verified = checkCertificate(cert, spec);
  assert.equal(verified.H, H);
  assert.equal(graph.nodes.length, d);
  assert.equal(checkCertificate(makeCertificate(graph), spec).H, H);
  const n = 10n ** 12n, answer = fromCertificate(verified, n);
  for (const [x, y] of answer.bounds) assert.ok(y - x < 2_000_000n);
  if (spec === small) {
    const fast = distribution(graph, n);
    const z = totals(graph, fast.v).slice(3);
    for (const [i, [x, y]] of answer.bounds.entries()) {
      assert.ok(x * unit <= z[i] * scale);
      assert.ok(y * unit >= (z[i] + fast.loss) * scale);
    }
  } else {
    const [x, y] = fromCertificate(verified, 1000000).bounds[1];
    assert.ok(x > 727121610000000n && y < 727121620000000n);
  }
  for (const [index, value] of [[0, 0], [1, Number(scale)], [2, -1], [3, NaN]]) {
    const broken = structuredClone(cert);
    broken[0][index] = value;
    assert.throws(() => checkCertificate(broken, spec));
  }
  console.log(d, 'rows,', verified.edges, 'checked transitions, H =', H, answer);
}
