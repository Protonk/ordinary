// Read the strip without the shader. Use integers to check both the
// minimisation and the point at which the lead actually reaches its seat.
import assert from 'node:assert/strict';
import { admit, experiment } from '../parley/strip.mjs';
import { arm, difference, fitted, flat, settle } from '../site/lead.js';
import { kernel, states } from '../site/material.js?accounts';
import { opening } from '../site/opening.js';
import { windowSitting } from '../site/light.js';
import { showing } from '../site/showing.js';
import { ledger } from '../site/studies/returns.js';

const mount = (s) => Number(Boolean(s & 32)) - Number(Boolean(s & 128));
const run = (path, q = flat) => path.slice(1).reduce(settle, q);
const scaled = ({ n, p }, bits) => n << BigInt(bits - p);

function check(before, s) {
  const after = settle(before, s);
  const bits = Math.max(before.p, after.p);
  const D = 1n << BigInt(bits), a = scaled(before, bits), b = scaled(after, bits);
  assert(b >= 0n && 2n * b <= D);
  // Twice the variation of the original squared mismatches, in units
  // of 1/D². The common strain cancels. Add the seat and the drag.
  const left = s & 32 ? D : -D, right = s & 128 ? D : -D;
  const elastic = (x) => ((x + left) ** 2n + (x - right) ** 2n) / 2n + D * x;
  const cost = (x) => elastic(x) + 31n * (x - a) ** 2n;
  assert(cost(b) <= elastic(a));
  const slope = (cost(b + 1n) - cost(b - 1n)) / 2n;
  assert(b === 0n ? slope >= 0n : slope === 0n);
  return after;
}

for (const s of states.keys()) {
  assert.equal(difference(s), mount(s));
  for (const q of [flat, fitted, { n: 1n, p: 6 }, { n: 63n, p: 11 }]) check(q, s);
}
assert.deepEqual(settle(flat, 475), { n: 1n, p: 6 });
assert.deepEqual(settle(flat, 379), flat);
assert.deepEqual(run([347, 475, 347]), flat);
assert.deepEqual(run([347, 475, 475, 347]), { n: 929n, p: 16 });

// Every step is an accepted change of size. The inner two moves are
// the excursion of 6. Keep even the mobile mask and the signed order.
const left = [347, 475, 411, 475, 347], right = [347, 379, 315, 379, 347];
const key = (s) => JSON.stringify([ledger(s), states[s].mobile]);
assert.deepEqual(admit(left, key), [right, left]);
function record(path) {
  return path.map((s, i) => {
    const { energy12, bands, bragg } = states[s];
    const heat = i ? kernel[path[i - 1]].flips.find((e) => e.to === s).heat12 : 0;
    return [key(s), energy12, bands, bragg, heat];
  });
}
assert.deepEqual(record(left), record(right));
assert.deepEqual(run(right), flat);
assert.deepEqual(run(left), { n: 59519n, p: 21 });
assert.deepEqual(run([...left, 347]), { n: 796513n, p: 26 });
assert.deepEqual(run([...left, 347, 347]), flat);
const next9 = (s) => kernel[s].flips.find((e) => e.code === 9).heat12;
assert.deepEqual([next9(475), next9(379)], [-12, 12]);

// No reset of the lead between six-move returns.
const { paths } = experiment('astra', 'optical');
assert.equal(paths.length, 8);
let q = fitted;
for (let trip = 0; trip < 4; trip++) {
  const expected = run(paths[0], q);
  for (const p of paths) {
    assert.deepEqual(p.map(mount), [1, 1, 0, 1, 1, 1, 1]);
    assert.deepEqual(run(p, q), expected);
  }
  q = expected;
}

// Public clock. Compare all three old inputs at every scheduled exposure
// of the two passes and check that the new coordinate is the only change.
const old = windowSitting(), now = windowSitting({ lead: true });
const one = windowSitting({ lead: true }), two = windowSitting({ lead: true });
const optics = ({ sun, strain, bend }) => [sun, strain, bend];
assert.deepEqual([56, 57, 62, 63].map((i) => opening[i]), [2151, 2151, 2247, 2247]);
for (let i = 0; i <= 256; i++) {
  const a = one(380 + i / 32), b = two(428 + i / 32);
  assert.deepEqual(optics(a), optics(b));
  assert.equal(a.bow, 0);
  assert(b.bow > 3.69 && b.bow < 4.47);
}
const { advance } = showing();
q = fitted;
let prior = q;
for (let i = 1; i <= 512; i++) {
  const s = advance();
  prior = q;
  q = check(prior, s);
  if (i < 9) continue;
  const t = 8 * (i - 9.5);
  for (const f of [0, .5, .96875]) {
    if (t + 8 * f < 0) continue;
    const { bow, ...rest } = now(t + 8 * f);
    assert.deepEqual(rest, old(t + 8 * f));
    const w = f * f * (3 - 2 * f);
    assert.equal(bow, arm(prior) * (1 - w) + arm(q) * w);
  }
}
const skipped = windowSitting({ lead: true }), regular = windowSitting({ lead: true });
for (let i = 0; i <= 2000; i++) {
  const x = regular(i);
  if ([0, 84, 380, 428, 436, 516, 1000, 2000].includes(i)) assert.deepEqual(skipped(i), x);
  if (i >= 540 && i <= 588) assert.equal(x.bow, 0);
}
console.log('Lead verified through 512 attempts. Two four-flip returns leave 59519/2097152 and 0.');
console.log('257 pairs of equal sun, dilation and bend separated by the lead, 380–388 and 428–436 s.');
