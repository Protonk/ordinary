// A 4 by 3 strip. Columns wrap, the top and bottom edges are free.
// A set bit is the larger of the two local rest lengths.
export const sites = 12, choices = 18, temperature = 1.5;
export const bit = (s, i) => (s >> i) & 1;
const right = (i) => i % 4 === 3 ? i - 3 : i + 1;
const left = (i) => i % 4 === 0 ? i + 3 : i - 1;

export function measure(s) {
  let large = 0, bragg = 0, contacts = 0, diagonal = 0, bands = 0, mobile = 0;
  for (let i = 0; i < sites; ++i) {
    const b = bit(s, i);
    large += b;
    bragg += (2 * b - 1) * ((i + (i >> 2)) % 2 ? -1 : 1);
    if (bit(s, right(i)) === b) contacts++;
    if (i < 8) {
      if (bit(s, i + 4) === b) contacts++;
      if (bit(s, right(i) + 4) === b) diagonal++;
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
  const bonds = contacts + diagonal / 4;
  return {
    large,
    strain,
    elastic,
    contacts,
    bonds,
    energy: elastic + bonds,
    energy12: 12 * bonds + large * (12 - large),
    mobile,
    bands,
    flow: !!bands,
    bragg,
    crystal: Math.abs(bragg) >= 8,
  };
}

export const states = Array.from({ length: 4096 }, (_, s) => measure(s));

// Codes 0..11 change local dimensions. Codes 12..17 transport one period
// along a dilated shear band. A missing gate has no thermal edge.
function channel(s, code) {
  if (!Number.isInteger(code) || code < 0 || code >= choices) throw RangeError('Unknown channel');
  const before = states[s], local = code < sites, band = (code - sites) >> 1;
  const open = !!(local ? before.mobile & (1 << code) : before.bands & (1 << band));
  if (!open) return null;
  const to = local ? s ^ (1 << code) : s;
  const heat12 = states[to].energy12 - before.energy12;
  return { code, to, heat12, slip: local ? 0 : code % 2 ? -1 : 1 };
}

// Numerical reading of one proposal for the earlier instruments.
export function offer(s, code) {
  const edge = channel(s, code);
  if (!edge) return { to: s, cost: 0, acceptance: 0, slip: 0 };
  const cost = edge.heat12 / 12;
  return { to: edge.to, cost, acceptance: Math.exp(-Math.max(0, cost) / temperature), slip: edge.slip };
}

// Exact weights. A term [k,c] contributes c z^k / 18, z = exp(-1/18).
// Each allowed change takes its mass from a single common hold.
function continuations(s) {
  const terms = new Map([[0, choices]]);
  const edges = [], flips = [];
  for (let code = 0; code < choices; code++) {
    const edge = channel(s, code);
    if (!edge) continue;
    const k = Math.max(0, edge.heat12);
    terms.set(k, (terms.get(k) ?? 0) - 1);
    edge.weight = [[k, 1]];
    edges.push(edge);
    if (!edge.slip) flips.push(edge);
  }
  // Any blocked channel or uphill cost gives a positive hold. At 4095
  // there are slides but no hold, so a self edge is not a synonym for rest.
  const hold = [...terms].filter(([, c]) => c);
  if (hold.length) edges.push({ code: -1, to: s, heat12: 0, slip: 0, weight: hold });
  terms.set(0, terms.get(0) + edges.filter((e) => e.slip).length);
  const self = [...terms].filter(([, c]) => c);
  return { edges, flips, self };
}

export const kernel = states.map((_, s) => continuations(s));
// The size projection forgets which unchanged entries carried current.
export const moves = kernel.map(({ flips }, s) => [...flips.map((e) => e.to), s]);

export function probability(weight) {
  return weight.reduce((v, [k, c]) => v + c * Math.exp(-k / 18), 0) / choices;
}
