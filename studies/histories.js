// Enumerate the support, without weighting more probable paths more heavily.
// Slip and hold have identical effects on all readings in this experiment.
import { bit, moves, states } from '../material.js';
import { initial } from '../opening.js';

export const horizon = 3;
export function histories(start = initial, length = horizon) {
  let paths = [[start]];
  for (let t = 0; t < length; t++) {
    paths = paths.flatMap((p) => moves[p.at(-1)].map((next) => [...p, next]));
  }
  return paths;
}
export const all = histories();

export function first(p, what) {
  return p.findIndex((s) => states[s][what]);
}

export function verdict(p) {
  const f = first(p, 'flow'), c = first(p, 'crystal');
  if (f < 0) return c < 0 ? 'Neither' : 'Crystal only';
  if (c < 0) return 'Flow only';
  return f === c ? 'Together' : f < c ? 'Flow first' : 'Crystal first';
}

export const film = (p) => p.map((s) => states[s].large).join(' ');
export function findPair(paths) {
  const seen = new Map();
  for (const p of paths) {
    const key = [film(p), p.at(-1)].join('/');
    const order = verdict(p);
    if (!seen.has(key)) seen.set(key, {});
    const group = seen.get(key);
    group[order] = p;
    if (group['Flow first'] && group['Crystal first']) {
      return [group['Flow first'], group['Crystal first']];
    }
  }
}
export const pair = findPair(all);

// One clock for sending and delivery. The state at 0 is common knowledge.
// Photos from 1,2,3 take one tick. The optional probe at 1 takes two.
// 'sites' reads the indicated sites in every photograph without extra delay.
export function compatible(path, time, prior = all, probe = false, sites = 0) {
  return prior.filter((other) => {
    if (probe && time >= 3 && bit(other[1], 7) !== bit(path[1], 7)) return false;
    for (let t = 1; t <= Math.min(horizon, time - 1); t++) {
      if (
        states[other[t]].large !== states[path[t]].large ||
        ((other[t] ^ path[t]) & sites)
      ) return false;
    }
    return true;
  });
}

// Earliest justified report of a realized first hit, or absence through
// the horizon. An inference about a future event is only a forecast.
export function knowledge(path, what, prior, probe, sites = 0) {
  const fact = first(path, what);
  const trueAt = fact < 0 ? horizon : fact;
  for (let t = trueAt; t <= horizon + 1; t++) {
    if (compatible(path, t, prior, probe, sites).every((q) => first(q, what) === fact)) return t;
  }
  return null;
}
