// In the flip trials the population changes by one per attempt.
// The slip trials below use the steps with unchanged sizes.
import { choices, kernel, states, temperature } from '../site/material.js';
import { opening } from '../site/opening.js';
import { flat, settle } from '../site/lead.js';
import { circuit } from '../site/studies/fossil.js';
import { astra, ledger, observe, trace } from '../site/studies/returns.js';

const population = (s) => states[s].large;
const energy12 = (s) => states[s].energy12;
const rowKey = (s) => JSON.stringify(ledger(s));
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

// An observed stall with one open row, or an explicitly required slip.
// Return the exact unnormalised masses. Each signed slip has unit mass.
function branches(s, t, required) {
  const edges = kernel[s].edges.filter((e) => e.to === s && (!required || e.slip));
  return { s, t, edges };
}
function slides(record) {
  if (record === 'window') {
    const steps = [];
    for (let t = 1; t <= 134; t++) {
      const s = opening[t];
      if (s === opening[t - 1] && states[s].bands) steps.push(branches(s, t, false));
    }
    return { steps };
  }
  // The first and last accepted moves (site seven) are common to all words.
  if (!kernel[122].flips.some((e) => e.to === 250) || !kernel[250].flips.some((e) => e.to === 122)) {
    throw Error('Lost the excursion');
  }
  return { steps: [branches(250, 2, true)] };
}

export function experiment(family, record) {
  if (choices !== 18 || 12 * temperature !== 18) throw Error('Unexpected thermal scale');
  if (family === 'slips') return slides(record);
  const mounted = family === 'mounting';
  if (mounted && !['gates', 'seated'].includes(record)) throw Error('Unknown mounting record');
  const key = {
    'strain': population,
    'optical': (s) => observe(s, 'optical'),
    'rows+bonds': rowKey,
    'gates': (s) => rowKey(s) + ':' + states[s].mobile,
  }[mounted ? 'gates' : record];
  const ref = family === 'fossil' ? circuit
    : mounted ? [347, 475, 411, 475, 347, 475, 347]
    : family === 'astra' ? astra[0] : family === 'home' ? trace([[true, true]]) : null;
  if (!ref || !key) throw Error('Unknown experiment');
  // The last reading is a condition on the entire path. Do not restart
  // the lead at the intermediate return to 347, or inspect a rounded arm.
  const admitted = admit(ref, key);
  const paths = record === 'seated'
    ? admitted.filter(p => p.slice(1).reduce(settle, flat).n === 0n)
    : admitted;
  if (!paths.length) throw Error('Empty admission');
  const used = [...new Set(paths.flat())];
  return {
    paths,
    // The conditional thermal weights are proportional to z^uphill with z = exp(-1/18).
    energy12: Object.fromEntries(used.map((s) => [s, energy12(s)])),
    ordered: used.filter((s) => states[s].crystal),
    open: used.filter((s) => states[s].flow),
  };
}

if (import.meta.main) {
  if (Deno.args.length !== 2) throw Error('Expected a family and a record');
  console.log(JSON.stringify(experiment(...Deno.args)));
}
