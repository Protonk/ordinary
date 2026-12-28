import assert from 'node:assert/strict';
import { activity, minimum, slipBound } from '../site/studies/activity.js';
import { offer, states } from '../site/material.js';

const [num, den] = slipBound();
assert.ok(num * 1_000_000n < 5167n * den);
assert.deepEqual(activity(), [3000000, 1]);

// Check the minimisation against all 4,095 nonempty original strips.
for (const T of [0.5, 1.5, 4]) {
  let best = Infinity;
  for (let s = 1; s < states.length; s++) {
    let acc = 0;
    for (let i = 0; i < 12; i++) {
      const { cost, acceptance } = offer(s, i);
      if (acceptance) acc += Math.floor(1e6 * Math.exp(-Math.max(0, Math.round(48 * cost)) / (48 * T)));
    }
    best = Math.min(best, acc);
  }
  assert.equal(minimum(4, (j) => Math.floor(1e6 * Math.exp(-j / (48 * T))))[0], best);
}
// mu = 10^6/18. Pr(Y < 54000) <= exp(-(mu-54000)^2/(2mu)) < 2^-21.
// This leaves enough margin after also subtracting Pr(any slip).
assert.ok((1000000 - 18 * 54000) ** 2 > 21 * 36 * 1000000);
assert.ok(5167 / 1e6 + 2 ** -21 < .0052);
console.log(
  'Integer bounds certify over 99.48% for no slips and at least 54,000 reversals in a million attempts.',
);
