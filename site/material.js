// A 4 by 3 strip. Columns wrap, the top and bottom edges are free.
// A set bit is the larger of the two local rest lengths.
export const sites = 12, choices = 18, temperature = 1.5;
export const bit = (s, i) => (s >> i) & 1;
const right = (i) => i % 4 === 3 ? i - 3 : i + 1;
const left = (i) => i % 4 === 0 ? i + 3 : i - 1;

export function measure(s) {
  let large = 0, bragg = 0, bonds = 0, bands = 0, mobile = 0;
  for (let i = 0; i < sites; ++i) {
    const b = bit(s, i);
    large += b;
    bragg += (2 * b - 1) * ((i + (i >> 2)) % 2 ? -1 : 1);
    if (bit(s, right(i)) === b) bonds++;
    if (i < 8) {
      if (bit(s, i + 4) === b) bonds++;
      if (bit(s, right(i) + 4) === b) bonds += .25;
    }
    // The facilitator does not include the site itself.
    if (
      bit(s, left(i)) || bit(s, right(i)) ||
      (i >= 4 && bit(s, i - 4)) || (i < 8 && bit(s, i + 4))
    ) {
      mobile |= 1 << i;
    }
  }
  for (let j = 0; j < 3; j++) if (((s >> (4 * j)) & 15) === 15) bands |= 1 << j;
  const strain = (large - 6) / 6;
  const elastic = 3 * (1 - strain * strain);
  return {
    large,
    strain,
    elastic,
    bonds,
    energy: elastic + bonds,
    mobile,
    bands,
    flow: !!bands,
    bragg,
    crystal: Math.abs(bragg) >= 8,
  };
}

export const states = Array.from({ length: 4096 }, (_, s) => measure(s));

// One thermal attempt. Codes 0..11 change local dimensions. Codes
// 12..17 transport one period of material along a dilated shear band.
export function offer(s, code) {
  const before = states[s], local = code < sites, band = (code - sites) >> 1;
  const open = !!(local ? before.mobile & (1 << code) : before.bands & (1 << band));
  const to = local && open ? s ^ (1 << code) : s;
  const cost = states[to].energy - before.energy;
  return {
    to,
    cost,
    acceptance: open ? Math.min(1, Math.exp(-cost / temperature)) : 0,
    slip: !local && open ? (code % 2 ? -1 : 1) : 0,
  };
}

// The support of the physical chain, including just one hold edge.
// A rejected proposal and a blocked gate have the same material history.
export const moves = states.map((_, s) => {
  const out = new Set();
  for (let a = 0; a < choices; a++) {
    const { to, acceptance } = offer(s, a);
    if (acceptance > 0) out.add(to);
    if (acceptance < 1) out.add(s);
  }
  return [...out];
});

// A proposal and its acceptance consume two words even at a blocked gate.
// The initial-state census uses precisely this transition and binning.
export const nextWord = (word) => (Math.imul(word, 1664525) + 1013904223) >>> 0;
export const proposal = (word) => Math.floor(choices * word / 4294967296);

export function specimen(s, seed) {
  const shear = [0, 0, 0];
  return () => {
    seed = nextWord(seed);
    const code = proposal(seed);
    seed = nextWord(seed);
    const u = seed / 4294967296;
    const { to, cost, acceptance, slip } = offer(s, code);
    const accepted = u < acceptance;
    if (accepted) {
      s = to;
      if (slip) shear[(code - sites) >> 1] += slip;
    }
    return { s, code, u, acceptance, accepted, heat: accepted ? cost : 0, shear: shear.slice() };
  };
}
