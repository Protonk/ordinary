// Two sites in the original 4 x 3 strip. This is the bath law, not a
// histogram of the opening. Carry only lower masses. The missing mass
// includes *all* numerical losses and bounds any collection of outcomes.
import { bit, choices, kernel, states, temperature } from '../material.js';
import { edge, unit } from './clock.js';

export { unit };
export const circuit = [90, 346, 2394, 2138, 2394, 346, 90];
export const visitor = 8, mark = 11;
const privatePair = (code) => code === visitor || code === mark;
const shut = (s) => !(states[s].mobile & (1 << mark));
const result = (data) => {
  const loss = unit - Object.values(data).reduce((a, b) => a + b, 0n);
  if (loss < 0n || loss > unit / 1000000000000000000n) throw Error('Uncertain mass');
  return { ...data, loss };
};

// A clamped channel contributes to the hold. In a selected history a
// forbidden event excludes that history, without changing any rate.
const laws = new Map();
function law(clamp) {
  if (temperature !== 1.5 || choices !== 18) throw Error('Check thermal scale');
  if (laws.has(clamp)) return laws.get(clamp);
  const rows = kernel.map(({ edges }, s) => {
    let hold = unit;
    const row = [];
    for (const e of edges) {
      if (e.code < 0 || (clamp && !privatePair(e.code))) continue;
      const [lo, hi] = edge(e.heat12, 18);
      row.push({ to: e.to, code: e.code, w: lo });
      hold -= hi;
    }
    if (hold > 0n) row.push({ to: s, code: -1, w: hold });
    return row;
  });
  laws.set(clamp, rows);
  return rows;
}

function add(pool, s, m) {
  if (m) pool.set(s, (pool.get(s) ?? 0n) + m);
}

const total = (pool) => {
  let n = 0n;
  for (const v of pool.values()) n += v;
  return n;
};

// Condition only on 8 having grown from 90. Stop at its first shrink.
// Classify the history of 11 before the stop. The bins are disjoint.
// tag 0: never grew, 1: grew once with 8 its sole facilitator,
// 2: all other visits. None of these labels enter a transition rate.
export function visits(mode, limit) {
  if (!['free', 'select', 'clamp'].includes(mode)) throw Error('Unknown cut');
  const rows = law(mode === 'clamp');
  let pool = new Map([[346, unit]]);
  const bins = { excluded: 0n, blank: 0n, erased: 0n, open: 0n, seated: 0n, direct: 0n };
  const series = [];
  for (let n = 0; n <= limit; n++) {
    series.push(result({ ...bins, pending: total(pool) }));
    if (n === limit) break;
    const next = new Map();
    for (const [key, mass] of pool) {
      const s = key & 4095, tag = key >> 12;
      for (const { code, to, w } of rows[s]) {
        const m = (mass * w) / unit;
        if (code === visitor) {
          if (!tag) bins.blank += m;
          else if (!bit(to, mark)) bins.erased += m;
          else if (!shut(to)) bins.open += m;
          else if (tag === 1) bins.direct += m;
          else bins.seated += m;
        } else if (code === mark) {
          const only = tag === 0 && !bit(s, 7) && !bit(s, 10);
          add(next, to + 4096 * (only ? 1 : 2), m);
        } else if (code >= 0 && mode === 'select') bins.excluded += m;
        else add(next, to + (tag << 12), m);
      }
    }
    pool = next;
  }
  return series;
}

// Count uninterrupted survival, with the gate either still closed since
// arrival, closed again, or currently open. The first shrink is absorbing.
export function survival(start, limit) {
  if (!bit(start, mark)) throw Error('Expected an impression at 11');
  const rows = law(false);
  let pool = new Map([[start + (shut(start) ? 0 : 4096), unit]]);
  const series = [];
  let gone = 0n;
  for (let n = 0; n <= limit; n++) {
    const next = new Map();
    const bins = { gone, closed: 0n, again: 0n, open: 0n };
    for (const [key, mass] of pool) {
      const s = key & 4095;
      bins[key < 4096 ? 'closed' : shut(s) ? 'again' : 'open'] += mass;
      if (n === limit) continue;
      for (const { code, to, w } of rows[s]) {
        const m = (mass * w) / unit;
        if (code === mark) gone += m;
        else add(next, to + ((key >= 4096 || !shut(to)) ? 4096 : 0), m);
      }
    }
    series.push(result(bins));
    pool = next;
  }
  return series;
}

// Lower rates per sweep of 3w+6 attempts, scaled by unit.
// The top and bottom have just one incident diagonal. edge() returns
// the mass for one specific address out of 18. Undo that factor here.
export function lifetime(middle) {
  const rate = (k) => 18n * edge(k, 18)[0];
  const A = 2n * rate(51) + (middle ? 2n : 1n) * rate(66);
  const B = rate(middle ? 42 : 27);
  // Upper bounds on the mean in hundredths of a sweep.
  const upper = (n) => Number((100n * n + A * B - 1n) / (A * B)) / 100;
  return { A, B, open: upper(unit * (A + unit)), closed: upper(unit * (A + unit + B)) };
}

// An ordered chain of k actual flips on a graph of degree at most four.
// For an absence at distance d from the nearest large site, k=d-1
// to clear the neighbourhood after a shrink and k=d to refill it.
export function chainBound(width, attempts, k) {
  if (![width, attempts, k].every(Number.isSafeInteger) || width < 4 || attempts < 0 || k < 0) {
    throw RangeError('Invalid strip or time');
  }
  if (k > attempts) return [0n, 1n];
  let n = 1n;
  for (let i = 0; i < k; i++) n = n * BigInt(attempts - i) / BigInt(i + 1);
  n *= 4n ** BigInt(k);
  const d = (3n * BigInt(width) + 6n) ** BigInt(k);
  return [n < d ? n : d, d];
}

// Fraction of a unit change carried by the support. Set restraint=0
// for a released specimen and 1 for a fixed length. The reference
// length is the equilibrium at state 90. These are separate mechanics.
export function support(s, restraint) {
  const m = 12;
  const excess = states[s].large - states[90].large;
  return {
    change: 2 * excess * (1 - restraint) / m,
    reaction: restraint * excess,
    energy: states[s].energy + restraint * excess * excess / m,
  };
}
