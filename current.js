// Conditional law of all three signed displacements given a size record.
// Each retained s represents the factor
//   (H_s + sum_open (u_j + u_j^-1)) / W_s,
// W_s = 18 P(s,s) and H_s = W_s - 2 (# open rows).
// Its multiplicity is sufficient for the final currents. The order of the
// factors would also be needed for questions about the first passage.
import { choices, kernel, moves, probability } from './material.js?accounts';

export function current() {
  const counts = new Map();
  function add(s, t) {
    if (!moves[s]?.includes(t)) throw Error('Impossible size transition');
    if (s === t && kernel[s].edges.some((e) => e.slip)) {
      counts.set(s, (counts.get(s) ?? 0n) + 1n);
    }
  }
  function factors() {
    return [...counts].map(([s, times]) => {
      const { edges, self } = kernel[s];
      return {
        s,
        times,
        total: self,
        branches: edges.filter((e) => e.to === s),
      };
    });
  }
  return { add, factors };
}

export function increment(edge, row) {
  return edge.slip && ((edge.code - 12) >> 1) === row ? edge.slip : 0;
}

// Display only. Exact values are sums of 2 times the multiplicities
// divided by the corresponding total polynomials.
export function meanSquare(factors, row) {
  let sum = 0;
  for (const { times, total, branches } of factors) {
    if (branches.some((e) => increment(e, row))) {
      sum += Number(times) * 2 / (choices * probability(total));
    }
  }
  return sum;
}

// Expand a small record as Laurent coefficients in u_row, each a polynomial
// in z. Divide by their sum to normalize. Paths count holds only once,
// including when a different row could also have moved.
export function distribution(factors, row) {
  let layer = new Map([[0, { count: 1n, terms: new Map([[0, 1n]]) }]]);
  for (const { times, branches } of factors) {
    for (let n = 0n; n < times; n++) {
      const next = new Map();
      for (const [x, source] of layer) {
        for (const e of branches) {
          const y = x + increment(e, row);
          if (!next.has(y)) next.set(y, { count: 0n, terms: new Map() });
          const target = next.get(y);
          target.count += source.count;
          for (const [k, c] of source.terms) {
            for (const [p, a] of e.weight) {
              const power = p + k;
              const value = (target.terms.get(power) ?? 0n) + c * BigInt(a);
              if (value === 0n) target.terms.delete(power);
              else target.terms.set(power, value);
            }
          }
        }
      }
      layer = next;
    }
  }
  return layer;
}
