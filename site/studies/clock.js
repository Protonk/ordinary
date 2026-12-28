import { states } from '../material.js';
// A second specimen, four columns and TWO rows. Same temperature and
// weights as the first. The clock here counts every proposal, including holds.
export const initial = 23;
const bits = (s) => Array.from({ length: 8 }, (_, i) => (s >> i) & 1);
const index = (r, c) => 4 * r + ((c + 4) % 4);
function measure(s) {
  const a = bits(s);
  let n = 0, e8 = 0, b = 0;
  const enabled = [];
  for (let i = 0; i < 8; i++) {
    const r = i >> 2, c = i % 4, j = index(r, c + 1), y = i ^ 4;
    n += a[i];
    b += ((r + c) % 2 ? -1 : 1) * (2 * a[i] - 1);
    e8 += 8 * (a[i] === a[j]);
    if (!r) e8 += 8 * (a[i] === a[y]) + 2 * (a[i] === a[j + 4]);
    if (a[j] || a[y] || a[index(r, c - 1)]) enabled.push(i);
  }
  return {
    enabled,
    e8: e8 + n * (8 - n),
    hit: Number((s & 15) === 15 || s >= 240) + 2 * Number(Math.abs(b) >= 4),
  };
}
export const spin = Array.from({ length: 256 }, (_, i) => measure(i));

// The half-turn exchanges rows AND reverses columns. Reflecting just
// the rows would replace the down-right contacts by down-left ones.
function canonical(s, height = 2) {
  const a = Array.from({ length: 4 * height }, (_, i) => (s >> i) & 1);
  let best = s;
  for (let k = 0; k < 4; k++) {
    for (const d of [1, -1]) {
      let t = 0;
      for (let i = 0; i < a.length; i++) {
        t |= a[i] << index(d === 1 ? i >> 2 : height - 1 - (i >> 2), k + d * (i % 4));
      }
      best = Math.min(best, t);
    }
  }
  return best;
}
export const orbit = spin.map((_, s) => canonical(s));
export const small = { state: spin.map((a) => ({ ...a, cost: a.e8 })), orbit, den: 12, seed: initial };
export const original = {
  state: states.map((a) => ({
    cost: 12 * a.bonds + a.large * (12 - a.large),
    hit: Number(a.flow) + 2 * Number(a.crystal),
    enabled: Array.from({ length: 12 }, (_, i) => i).filter((i) => (a.mobile >> i) & 1),
  })),
  orbit: states.map((_, s) => canonical(s, 3)),
  den: 18,
  seed: 122,
};
export const unit = 1n << 100n;
const up = (x) => (x + unit - 1n) / unit;
const memo = new Map();

// Each enabled directed edge has mass exp(-max(0,delta)/12)/12
// for the 8-site strip. Replace 12 by 18 for the 12-site strip.
// delta is cost in eighths (respectively twelfths).
export function edge(delta, d = 12) {
  delta = Math.max(0, delta);
  const key = d + ':' + delta, D = BigInt(d);
  if (memo.has(key)) return memo.get(key);
  if (!Number.isSafeInteger(delta) || delta >= 16 * d) throw Error('Taylor range');
  // At x=delta/(12*16) < 1, the even and next odd truncations
  // enclose exp(-x). Maintain a single exact rational partial sum.
  let num = 1n, den = 1n, power = 1n, hi;
  for (let k = 1n; k <= 31n; k++) {
    power *= -BigInt(delta);
    den *= 16n * D * k;
    num = num * 16n * D * k + power;
    if (k === 30n) hi = (unit * num + den - 1n) / den;
  }
  let lo = unit * num / den;
  for (let i = 0; i < 4; i++) {
    lo = lo * lo / unit;
    hi = up(hi * hi);
  }
  const result = [lo / D, (hi + D - 1n) / D];
  memo.set(key, result);
  return result;
}

export const names = [
  'Neither',
  'Open only',
  'Ordered only',
  'Open then ordered',
  'Ordered then open',
  'Simultaneous',
];
// 0,1,2 transient, 3,4,5 terminal. Monitor both events through
// the horizon, even if the first was at the initial observation.
export function advance(m, s, spec = small) {
  if (m >= 3) return m;
  const h = spec.state[s].hit;
  if (!m) return h === 3 ? 5 : h;
  return (m | h) === 3 ? m + 2 : m;
}

// Each row stores inclusive lower and upper numerators over unit.
export function chain(mark = true, spec = small, seed = spec.seed) {
  const nodes = [], rows = [], keys = new Map();
  function enter(s, m) {
    if (!mark) m = 0;
    const x = m >= 3 ? 0 : spec.orbit[s], key = 6 * x + m;
    if (!keys.has(key)) {
      keys.set(key, nodes.length);
      nodes.push({ s: x, m });
    }
    return keys.get(key);
  }
  enter(seed, advance(0, seed, spec));
  for (const [i, { s, m }] of nodes.entries()) {
    const row = new Map();
    const link = (j, lo, hi) => {
      const [a, b] = row.get(j) ?? [0n, 0n];
      row.set(j, [a + lo, b + hi]);
    };
    let a = unit, b = unit;
    for (const k of spec.state[s].enabled) {
      const y = s ^ (1 << k);
      const [lo, hi] = edge(spec.state[y].cost - spec.state[s].cost, spec.den);
      a -= hi;
      b -= lo;
      link(enter(y, advance(m, y, spec)), lo, hi);
    }
    if (a < 0n) throw Error('Negative bound');
    link(i, a, b);
    rows.push(row);
  }
  return { nodes, rows };
}

// A fast finite-horizon answer. Round every dot product down.
// No renormalisation. One shared missing mass bounds every event.
function product(A, B) {
  const C = A.map(() => B.map(() => 0n));
  for (let i = 0; i < A.length; i++) {
    for (let k = 0; k < B.length; k++) {
      const x = A[i][k];
      if (x) { for (let j = 0; j < B.length; j++) C[i][j] += x * B[k][j]; }
    }
    for (let j = 0; j < B.length; j++) C[i][j] /= unit;
  }
  return C;
}
export function distribution({ rows }, n) {
  n = BigInt(n);
  if (n < 0n) throw Error('Negative duration');
  let P = rows.map((r) => rows.map((_, j) => r.get(j)?.[0] ?? 0n));
  let v = rows.map((_, i) => i ? 0n : unit), squares = 0, steps = 0;
  while (n) {
    if (n & 1n) {
      v = product([v], P)[0];
      steps++;
    }
    n >>= 1n;
    if (n) {
      P = product(P, P);
      squares++;
    }
  }
  return { v, loss: unit - v.reduce((a, b) => a + b), squares, steps };
}
export function totals({ nodes }, v) {
  const a = names.map(() => 0n);
  for (let i = 0; i < nodes.length; i++) a[nodes[i].m] += v[i];
  return a;
}

// Certificate manufacture. These doubles need not be trusted. Solve for
// the expected time to reach a terminal and the three terminal probabilities.
function solve({ rows, nodes }) {
  const d = rows.length;
  const A = rows.map((r, i) => {
    const m = nodes[i].m;
    const x = rows.map((_, j) => Number(i === j));
    if (m < 3) { for (const [j, [lo]] of r) x[j] -= Number(lo) / Number(unit); }
    return x.concat([Number(m < 3), Number(m === 3), Number(m === 4), Number(m === 5)]);
  });
  // I-Q is a nonsingular M-matrix on these transient states.
  for (let k = 0; k < d; k++) {
    const a = A[k][k];
    if (!(a > 0)) throw Error('Bad pivot');
    for (let j = k; j < d + 4; j++) A[k][j] /= a;
    for (let i = 0; i < d; i++) {
      if (i !== k) {
        const b = A[i][k];
        for (let j = k; j < d + 4; j++) A[i][j] -= A[k][j] * b;
      }
    }
  }
  return A.map((r) => r.slice(d));
}

export const scale = 1000000000000000n;
export function makeCertificate(graph) {
  return (graph.nodes.length > 200 ? sweeps(graph) : solve(graph)).map(([time, ...p]) => {
    const h = Math.ceil(4 * time);
    return [h, ...p.map((x) => Math.max(0, Math.floor((x - 1e-12 * h) * Number(scale))))];
  });
}

// An independent route to a long-time answer. Check each edge once.
// No linear solve or squaring in the checker. Row order is given by chain().
export function checkCertificate(table, spec = small) {
  const { rows, nodes } = chain(true, spec);
  const fail = () => {
    throw Error('Bad first-passage certificate');
  };
  if (!Array.isArray(table) || table.length !== rows.length) fail();
  const v = table.map((r) => {
    if (!Array.isArray(r) || r.length !== 4 || !r.every((x) => Number.isSafeInteger(x) && x >= 0)) fail();
    return r.map((x) => BigInt(x));
  });
  let H = 0n, edges = 0;
  for (const [i, r] of rows.entries()) {
    const [h, ...l] = v[i], m = nodes[i].m;
    if (m >= 3) {
      if (h || l.some((x, a) => x !== (a + 3 === m ? scale : 0n))) fail();
      continue;
    }
    let delay = unit;
    const bound = [0n, 0n, 0n];
    for (const [j, [lo, hi]] of r) {
      edges++;
      delay += hi * v[j][0];
      for (let c = 0; c < 3; c++) bound[c] += lo * v[j][c + 1];
    }
    if (h * unit < delay || l.some((x, c) => x * unit > bound[c])) fail();
    if (h > H) H = h;
  }
  return { edges, H, lower: v[0].slice(1) };
}

// Eventual lower bounds minus an upper bound on unfinished probability.
// Keep endpoints as integers in units of 10^-15, rounding outwards.
export function fromCertificate({ H, lower }, n) {
  if (n < 0) throw Error('Negative duration');
  const exponent = BigInt(n) / (2n * H);
  const divisor = 1n << (exponent > 50n ? 50n : exponent);
  const tail = (scale + divisor - 1n) / divisor;
  const residual = scale - lower.reduce((a, b) => a + b);
  return { exponent, tail, bounds: lower.map((x) => [x > tail ? x - tail : 0n, x + residual]) };
}

// On the larger strip use sparse Gauss-Seidel sweeps. The certificate
// checker validates the result with the same integer inequalities.
function sweeps({ nodes, rows }) {
  const x = nodes.map(({ m }) => [0, Number(m === 3), Number(m === 4), Number(m === 5)]);
  const kernel = rows.map((row, i) => {
    const weight = Number(unit - row.get(i)[0]);
    const entries = [];
    if (nodes[i].m < 3) {
      for (const [j, [p]] of row) if (i !== j) entries.push([x[j], Number(p) / weight]);
    }
    return { entries, v: x[i], wait: Number(unit) / weight };
  }).filter((r) => r.entries.length);
  for (let iter = 0; iter < 50000; iter++) {
    let err = 0;
    for (const { entries, v, wait } of kernel) {
      let a = wait, b = 0, c = 0, d = 0;
      for (const [z, p] of entries) {
        a += p * z[0];
        b += p * z[1];
        c += p * z[2];
        d += p * z[3];
      }
      err = Math.max(
        err,
        Math.abs(a - v[0]) / 1000,
        Math.abs(b - v[1]),
        Math.abs(c - v[2]),
        Math.abs(d - v[3]),
      );
      v[0] = a;
      v[1] = b;
      v[2] = c;
      v[3] = d;
    }
    if (err < 1e-14) return x;
  }
  throw Error('No convergence');
}
