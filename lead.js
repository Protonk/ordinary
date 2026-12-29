import { bit } from './material.js?accounts';

// The mounting of 6 takes q of the available length from 5 and gives it
// to 7. Positive q is the same turn throughout. Only its arm is drawn.
export const difference = (s) => bit(s, 5) - bit(s, 7);

// Exact q = n / 2^p. Start with a fitted bow before the first attempt.
export const fitted = Object.freeze({ n: 1n, p: 1 });
export const flat = Object.freeze({ n: 0n, p: 1 });

// Minimise q²/2 + (1/2 + difference(s))q + 31(q-old)²/2 on q >= 0.
// Receive the new sizes even if they are unchanged. No feedback to the strip.
export function settle({ n, p }, s) {
  const d = difference(s);
  const next = 31n * n - (BigInt(1 + 2 * d) << BigInt(p - 1));
  if (next <= 0n) return flat;
  if (d === -1 && p === 1 && n === 1n) return fitted;
  return { n: next, p: p + 5 };
}

// Keep 53 fractional places on the way to the painter only.
// q = 1 - cos(theta), so the visible arm is 15 sin(theta).
export function arm({ n, p }) {
  const q = Number(n >> BigInt(Math.max(p - 53, 0))) * 2 ** -Math.min(p, 53);
  return 15 * Math.sqrt(q * (2 - q));
}
