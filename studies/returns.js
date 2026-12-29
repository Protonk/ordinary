// Optical input, mechanical state variables, and optional extra instruments.
// Rows and all three bond counts are reported separately. This implies
// equality of the full energy curve under uniform strain, not just its minimum.
import { bit, choices, offer, states, temperature } from '../material.js';

export function ledger(s) {
  const rows = [0, 0, 0];
  let h = 0, v = 0, d = 0;
  for (let i = 0; i < 12; i++) {
    const j = i % 4 === 3 ? i - 3 : i + 1, a = bit(s, i);
    rows[i >> 2] += a;
    h += a === bit(s, j);
    if (i < 8) {
      v += a === bit(s, i + 4);
      d += a === bit(s, j + 4);
    }
  }
  return { rows, h, v, d };
}

export const start = 2426;
// A six-step loop. In the first three steps each path visits both
// thresholds, in opposite order. The return has a second independent choice.
export function block(crystalFirst, late = false) {
  return [crystalFirst ? 2938 : 3450, 3962, 3930, 3962, late ? 2938 : 3450, start];
}
export const trace = (word) => [start, ...word.flatMap(([f, l]) => block(f, l))];

export function observe(s, channel) {
  const a = states[s];
  // The earlier strain-only study and the two counts of the held-lead study.
  if (channel === 'light') return a.large;
  if (channel === 'optical') return a.large + ':' + a.contacts;
  if (channel === 'energy') return a.large + ':' + a.bonds;
  if (channel === 'resolved') return s;
  return JSON.stringify(ledger(s)) + ':' + a.mobile;
}

// For an exact population movie that changes on every attempt, every
// transition is a spin flip. Parallel edges cannot multiply the count.
export function bridges(path, channel) {
  let support = new Map([[path[0], 1n]]);
  for (let i = 1; i < path.length; i++) {
    if (Math.abs(states[path[i]].large - states[path[i - 1]].large) !== 1) {
      throw Error('Expected a flip movie');
    }
    const next = new Map(), value = observe(path[i], channel);
    for (const [s, count] of support) {
      for (let j = 0; j < 12; j++) {
        const x = s ^ (1 << j);
        if ((states[s].mobile & (1 << j)) && observe(x, channel) === value) {
          next.set(x, (next.get(x) ?? 0n) + count);
        }
      }
    }
    support = next;
  }
  return support.get(path.at(-1)) ?? 0n;
}

// Lower bound on both conditional entropy and almost-sure log multiplicity
// per attempt, even with endpoints and the signed slip record supplied.
// Only two consecutive accepted flips contribute to the lower sum.
// Upper bound charges H(next spin | current spin, next observation).
export function rates(channel) {
  const obs = states.map((_, s) => observe(s, channel));
  const mass = states.map((a, s) => s ? Math.exp(-a.energy / temperature) : 0);
  const Z = mass.reduce((x, y) => x + y, 0);
  const steps = states.map((_, s) => {
    const flips = [];
    for (let i = 0; i < 12; i++) {
      const { to, acceptance } = offer(s, i);
      if (acceptance) flips.push([to, acceptance / choices]);
    }
    return flips;
  });
  let lower = 0, upper = 0, change = 0, returns = 0, bits = 0;
  for (let s = 1; s < states.length; s++) {
    const groups = new Map(), paths = new Map();
    // Hold is the unique equal-population spin successor, so costs zero.
    for (const [x, p] of steps[s]) {
      const key = obs[x];
      change += mass[s] * p;
      groups.set(key, (groups.get(key) ?? 0) + p);
      for (const [z, q] of steps[x]) {
        const pair = key + '|' + z;
        const g = paths.get(pair) ?? { prob: 0, n: 0, plog: 0 };
        g.prob += p * q;
        g.plog += p * q * Math.log2(p * q);
        g.n++;
        paths.set(pair, g);
      }
    }
    for (const [x, p] of steps[s]) {
      upper += mass[s] * p * Math.log2(groups.get(obs[x]) / p);
    }
    for (const [k, { prob, n, plog }] of paths) {
      const r = mass[s] * prob * Math.log2(n) / 2;
      lower += r;
      if (n > 1) bits += mass[s] * (prob * Math.log2(prob) - plog) / 2;
      if (k.endsWith('|' + s)) returns += r;
    }
  }
  return {
    logCount: lower / Z,
    entropy: bits / Z,
    returnOnly: returns / Z,
    upper: upper / Z,
    change: change / Z,
  };
}

// Exact number from one fully dilated state back to itself. The observer
// knows the population of this one free class, with all other sites resolved.
// Make k holes, go between k and k+1 p times, then fill the holes.
export function count(q, k, p) {
  let ways = 1n;
  for (let j = 0; j < k; j++) ways *= BigInt(q - j) * BigInt(j + 1);
  return ways * (BigInt(q - k) * BigInt(k + 1)) ** BigInt(p);
}

// Astra Dot's two routes from 122. They meet at 1658 on move four.
export const astra = [
  [122, 1146, 1274, 1146, 1658, 634, 122],
  [122, 634, 762, 634, 1658, 1146, 122],
];

// Weight for a whole block between every possible boundary state.
// Growth of the frontier stops when no new endpoint is discovered.
export function transfer(channel) {
  const labels = states.map((a, s) => {
    if (channel === 'row') return JSON.stringify(ledger(s));
    if (channel === 'band') return observe(s, 'energy') + ':' + a.bands;
    return observe(s, channel);
  });
  const starts = [122], rows = [];
  for (const start of starts) {
    let p = new Map([[start, 1]]);
    for (const target of astra[0].slice(1)) {
      const next = new Map();
      for (const [s, n] of p) {
        for (let j = 0; j < 12; j++) {
          const x = s ^ (1 << j);
          if ((states[s].mobile & (1 << j)) && labels[x] === labels[target]) {
            next.set(x, n + (next.get(x) ?? 0));
          }
        }
      }
      p = next;
    }
    for (const x of p.keys()) if (!starts.includes(x)) starts.push(x);
    rows.push(p);
  }
  const ordered = new Map(starts.map((s, i) => [s, rows[i]]));
  starts.sort((a, b) => a - b);

  return { starts, rows: starts.map((k) => starts.map((s) => ordered.get(k).get(s) ?? 0)) };
}
