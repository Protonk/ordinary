// Adapter for the original specimen. This observation forces ±1 population
// change per attempt. A hold, slide or rejected proposal cannot enter it.
import { choices, nextWord, proposal, specimen, states, temperature } from '../site/material.js';
import { astra, ledger, trace } from '../site/studies/returns.js';

const population = (s) => states[s].large;
const energy12 = (s) => 12 * states[s].bonds + population(s) * (12 - population(s));
const rowKey = (s) => JSON.stringify(ledger(s));
const word = (p) => p.slice(1).map((s, i) => Math.log2(s ^ p[i]));

export function admit(reference, key) {
  const [start] = reference;
  let pool = [[start]];
  for (const [i, target] of reference.slice(1).entries()) {
    if (Math.abs(population(target) - population(reference[i])) !== 1) throw Error('Expected a flip');
    const wanted = key(target);
    const next = [];
    for (const p of pool) {
      const s = p.at(-1);
      for (let j = 0; j < 12; j++) {
        if (!(states[s].mobile & (1 << j))) continue;
        const x = s ^ (1 << j);
        if (population(x) === population(target) && key(x) === wanted) next.push([...p, x]);
      }
    }
    pool = next;
  }
  return pool.filter((p) => p.at(-1) === reference.at(-1));
}

// Enumerate every initial word once. Only skip an entire replay if its
// proposal addresses alone already exclude all four admitted words.
export function census(paths) {
  const words = paths.map(word);
  for (const [i, b, c, d, j, f] of words) {
    if (
      ![9, 10].includes(i) || b !== 7 || c !== 7 || d !== 19 - i || ![9, 10].includes(j) || f !== 19 - j
    ) {
      throw Error('The proposal filter is specific to Astra');
    }
  }
  const count = paths.map(() => 0);
  const index = new Map(words.map((w, i) => [w.join(','), i]));
  const skip = (x) => nextWord(nextWord(x));
  for (let hi = 0; hi < 65536; ++hi) {
    for (let lo = 0; lo < 65536; ++lo) {
      const seed = hi * 65536 + lo;
      const x = nextWord(seed), i = proposal(x);
      if (i !== 9 && i !== 10) continue;
      const y = skip(x);
      if (proposal(y) !== 7) continue;
      const z = skip(y);
      if (proposal(z) !== 7 || proposal(skip(z)) !== 19 - i) continue;
      const trial = specimen(paths[0][0], seed);
      const steps = Array.from({ length: 6 }, () => trial());
      const k = index.get(steps.map((m) => m.code).join(','));
      if (k === undefined || !steps.every((m) => m.accepted)) continue;
      if (steps.some((m, t) => m.s !== paths[k][t + 1])) throw Error('Unexpected replay');
      count[k]++;
    }
  }
  return count;
}

export function experiment(family, record, seeds = false) {
  const key = {
    'strain': population,
    'rows+bonds': rowKey,
    'gates': (s) => rowKey(s) + ':' + states[s].mobile,
  }[record];
  const ref = family === 'astra' ? astra[0] : family === 'home' ? trace([[true, true]]) : null;
  if (!ref || !key || choices !== 18 || 12 * temperature !== 18) throw Error('Unknown experiment');
  const paths = admit(ref, key);
  if (!paths.length) throw Error('Empty admission');
  const used = [...new Set(paths.flat())];
  return {
    paths,
    // The conditional thermal weights are proportional to z^uphill with z = exp(-1/18).
    energy12: Object.fromEntries(used.map((s) => [s, energy12(s)])),
    ordered: used.filter((s) => states[s].crystal),
    open: used.filter((s) => states[s].flow),
    seeds: seeds ? census(paths) : null,
  };
}

if (import.meta.main) {
  const [family, record, mode] = Deno.args;
  console.log(JSON.stringify(experiment(family, record, mode === '--census')));
}
