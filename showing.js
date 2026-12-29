// A single legal showing of *sizes*. The accounts are indexed by suffixes
// of the size record. No account can ever name a direction of travel.
import { choices, kernel, moves } from './material.js?accounts';
import { initial, opening } from './opening.js';
import { current } from './current.js';

// Round Q exp(-k/18) down using an odd Taylor sum. Stop when the first
// omitted term is below 1/Q and the tail decreases. Error < 2 units
// including integer division. The 12-site costs have 0 <= k < 72.
export function portion(k, Q) {
  if (!Number.isInteger(k) || k < 0 || k >= 72 || typeof Q !== 'bigint' || Q < 65536n) {
    throw RangeError('Invalid cost or scale');
  }
  if (!k) return Q;
  const x = BigInt(k);
  let sum = 1n, den = 1n, power = 1n;
  for (let i = 1n;; i++) {
    den *= i * 18n;
    power *= -x;
    sum = sum * i * 18n + power;
    if (i >= 5n && i % 2n && -power * x * Q < den * (i + 1n) * 18n) {
      const due = sum * Q / den;
      if (due <= 0n) throw Error('Lost a legal change');
      return due;
    }
  }
}

// One stage uses suffixes of length r for Q = 65536 * 256^(r-1)
// departures. Each flip is charged once and the balance goes to self.
export function accounts(Q) {
  const unit = BigInt(choices) * Q;
  const powers = new Map(), rows = new Map(), balances = new Map();
  function row(s) {
    if (!rows.has(s)) {
      const shares = kernel[s].flips.map(({ heat12 }) => {
        const k = Math.max(0, heat12);
        if (!powers.has(k)) powers.set(k, portion(k, Q));
        return powers.get(k);
      });
      shares.push(unit - shares.reduce((a, b) => a + b, 0n));
      rows.set(s, shares);
    }
    return rows.get(s);
  }
  return (suffix) => {
    const s = suffix.at(-1);
    const weights = row(s);
    const key = suffix.join(',');
    if (!balances.has(key)) balances.set(key, weights.map(() => 0n));
    const due = balances.get(key);
    let first = 0;
    for (let i = 0; i < due.length; i++) {
      due[i] += weights[i];
      if (due[i] > due[first]) first = i;
    }
    // Ties follow increasing site number, then self.
    due[first] -= unit;
    return moves[s][first];
  };
}

export function showing() {
  let index = 0, length = 65536n, left = length, depth = 1;
  let choose = accounts(length);
  const recent = [initial];
  const law = current();
  function advance() {
    if (left === 0n) {
      depth++;
      length *= 256n;
      left = length;
      choose = accounts(length);
    }
    let next;
    if (index + 1 < opening.length) {
      next = opening[++index];
    } else {
      next = choose(recent.slice(-depth));
      left--;
    }
    law.add(recent.at(-1), next);
    recent.push(next);
    if (recent.length > depth + 1) recent.shift();
    return next;
  }
  return { advance, factors: law.factors };
}
