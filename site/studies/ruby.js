// Inverse experiment. The reader sees red centres and a fixed schedule.
// Its calibration knows the apparatus, including the opening dilation.
import { deflection, sunlight } from '../light.js?ruby';
import { kernel, moves, states } from '../material.js?accounts';

export const visits = [20, 836];
export const phases = [20, 28, 36, 44, 4, 12, 20];
export const quietPhases = [12, 20, 28, 36, 44, 4, 12];
export const outsideSmall = (s) => !(s & 15) || !(s & 3840);
export const overlaps = (u, other) => Math.abs(u - other) <= 2 * .5;

const all = states.map((_, i) => i);

// At zero load heat into the strip telescopes. Bound it even if we
// allow incompatible pairs of endpoints. Zero inside can be inconclusive.
export function heatBounds(first, last) {
  function range(candidates) {
    const e = candidates.map((s) => states[s].energy12);
    return [Math.min(...e), Math.max(...e)];
  }
  const [a, b] = range(first), [c, d] = range(last);
  return [c - b, d - a];
}

export function starts(readings) {
  // A null reading erases the observation. Its attempt must still occur.
  let possible = new Set(all);
  for (let i = readings.length - 1; i >= 0; i--) {
    if (readings[i] !== null) {
      const allowed = new Set(readings[i]);
      possible = new Set([...possible].filter((s) => allowed.has(s)));
    }
    if (i) {
      const future = possible;
      possible = new Set(all.filter((s) => moves[s].some((t) => future.has(t))));
    }
  }
  return [...possible];
}

export function census() {
  // No prior on the possible preparations. Count enabled growth edges
  // separately for each outcome. These counts are not thermal weights.
  const rows = new Map();
  for (const s of all) {
    if (states[s].large !== 4 || states[s].contacts !== 6) continue;
    for (const { to } of kernel[s].flips) {
      const h = states[to].contacts;
      if (!rows.has(h)) rows.set(h, { h, old: new Set(), edges: 0 });
      const row = rows.get(h);
      row.old.add(s);
      row.edges++;
    }
  }
  return [...rows.values()].sort((a, b) => a.h - b.h);
}

// A new calibration for each renderer. v is height on the pane, u is
// distance along the sill. The two fields have separate error budgets.
export function calibration(photograph) {
  const cache = new Map();
  return (phase, large, contacts = 6) => {
    const key = [phase, large, contacts].join();
    if (!cache.has(key)) {
      const opening = -1 / 3;
      const strain = opening + ((large - 6) / 6 - opening) / 6;
      cache.set(key, photograph({ sun: sunlight(phase), strain, bend: deflection(contacts) }));
    }
    return cache.get(key);
  };
}

export function reading(ref, { u, v }, phase, ruby, endpoint = true) {
  if (![u, v].every(Number.isFinite)) throw Error('Lost the red patch');
  // The pane is completely independent of deflection.
  const ns = new Set();
  for (let n = 0; n <= 12; n++) {
    if (Math.abs(ref(phase, n).v - v) <= 2 * .1) ns.add(n);
  }
  return all.filter((s) => {
    const a = states[s];
    if (!ns.has(a.large)) return false;
    return !endpoint || overlaps(ref(phase, a.large, ruby ? a.contacts : 6).u, u);
  });
}

export function decode(ref, shots, ruby, schedule = phases) {
  // Keep every overlapping interval. Discard the position along the sill
  // for intermediate photographs. In the control the instrument
  // cannot distinguish contacts at any time.
  if (shots.length !== schedule.length) throw Error('Missing exposures');
  return shots.map((shot, i) =>
    reading(ref, shot, schedule[i], ruby, i === 0 || i === schedule.length - 1)
  );
}
