import { kernel, states } from '../material.js?accounts';
import { arm, fitted, settle } from '../lead.js';
import { deflection, sunlight, windowSitting } from '../light.js?lead';
import { opening } from '../opening.js';

// Known preparation through attempt 9, including the fitted lead. The reader
// gets the sun, camera, clock and gain. It never sees later opening states.
export const first = 9, last = 30;
export const seconds = (i) => 8 * i - 68;
export const reference = opening.slice(1, first + 1).reduce(settle, fitted);
const start = opening[first];

export function change(path, i) {
  const x = path[i - first] ^ path[i - 1 - first];
  return x ? Math.log2(x) : -1;
}

export function choices(paths, i) {
  return [...new Set(paths.map((p) => change(p, i)))].sort((a, b) => a - b);
}

// Endpoints only. Read the public trajectory via the same clock as Figure 1.
// The preceding endpoint is at 4 seconds, just after the visitor arrives.
export function exposures(lead, measure) {
  const at = windowSitting({ lead });
  return Array.from({ length: last - first + 1 }, (_, k) => {
    const { sun, strain, bend, bow } = at(seconds(first + k));
    return measure({ sun, strain, bend, bow: bow ?? 0 });
  });
}

// Never confuse histories of sizes with distinct microscopic slip paths.
// A self edge must exist, and multiple reasons to stay count only once.
export function* read(lead, observations, measure, matches) {
  let pool = [{ path: [start], q: reference }];
  for (let i = first; i <= last; i++) {
    const sun = sunlight(seconds(i)), cache = new Map(), next = [];
    for (const { path, q } of pool) {
      const s = path.at(-1);
      const available = i === first ? [s] : new Set(kernel[s].edges.map((e) => e.to));
      for (const t of available) {
        const state = states[t];
        const mount = i === first ? q : settle(q, t);
        const bow = lead ? arm(mount) : 0;
        const key = [state.large, state.contacts, bow].join('/');
        if (!cache.has(key)) {
          cache.set(
            key,
            measure({
              sun,
              strain: -1 / 3 + (state.strain + 1 / 3) / 6,
              bend: deflection(state.contacts),
              bow,
            }),
          );
        }
        if (matches(observations[i - first], cache.get(key))) {
          next.push({ path: i === first ? path : [...path, t], q: mount });
        }
      }
    }
    if (next.length > 5000) throw Error('Too many ambiguous plates for this reader');
    pool = next;
    yield { i, paths: pool.map((t) => t.path) };
  }
}

export function ideal(lead) {
  const watch = ({ strain, bend, bow }) => [strain, bend, bow];
  return [...read(lead, exposures(lead, watch), watch, (a, b) => a.every((x, j) => x === b[j]))];
}
