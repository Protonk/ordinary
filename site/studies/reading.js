// Two distinct questions about the same observation. The filter starts at A
// with equal Gibbs weights. Each of these words forces a flip at every step.
// All contributing paths for a fixed word have equal probability since each
// energy increment and proposal probability is observed or fixed.
import { choices, sites, states } from '../material.js';
import { observe } from './returns.js';

export const p = 284, q = 1049, y = 286;
// Representatives specify the *readings* to condition on, never the moves.
export const zero = [y, p, y, p, y, p, y, p];
export const one = [268, 780, 781, 1805, 1804, 780, 796, p];
const labels = states.map((_, i) => observe(i, 'ledger'));

export function matches(s, t, extra = false) {
  return labels[s] === labels[t] && (!extra || Math.abs(states[s].bragg) === Math.abs(states[t].bragg));
}

export function filter(readings, extra = false, initial = new Map([[p, 1n], [q, 1n]])) {
  let counts = initial;
  for (const target of readings) {
    const next = new Map();
    for (const [s, n] of counts) {
      if (Math.abs(states[target].large - states[s].large) !== 1) throw Error('Expected a flip');
      for (let i = 0; i < sites; ++i) {
        const t = s ^ (1 << i);
        if ((states[s].mobile & (1 << i)) && matches(t, target, extra)) {
          next.set(t, (next.get(t) ?? 0n) + n);
        }
      }
    }
    counts = next;
  }
  return counts;
}

export function forecast(word, extra, known = false) {
  if (!/^[01]*$/.test(word)) throw Error('Expected binary word');
  const initial = known ? new Map([[q, 1n]]) : undefined;
  const counts = filter(Array.from(word).flatMap((digit) => digit === '0' ? zero : one), extra, initial);
  const a = counts.get(p) ?? 0n, b = counts.get(q);
  const ways = filter([y], extra, counts);
  const numerator = [...ways.values()].reduce((sum, n) => sum + n, 0n);
  return { a, b, numerator, denominator: BigInt(choices) * (a + b) };
}
