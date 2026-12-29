// Disjoint time blocks of proposals. Each reversal belongs to its
// largest aligned interval where its neighbourhood is undisturbed.
export function depths(codes, w, h) {
  const m = w * h, L = codes.length, D = Math.log2(L);
  if (!Number.isInteger(D)) throw Error('Expected a power of two');
  const out = new Uint8Array(L), last = new Int32Array(m);
  for (const step of [1, -1]) {
    last.fill(-1);
    for (let t = step > 0 ? 0 : L - 1; t >= 0 && t < L; t += step) {
      const i = codes[t];
      if (i >= m) continue;
      const s = last[i];
      if (s !== -1) out[t] = Math.max(out[t], D - Math.floor(Math.log2(s ^ t)));
      const r = Math.floor(i / w), c = i % w;
      for (let y = Math.max(0, r - 2); y <= Math.min(h - 1, r + 2); y++) {
        for (let x = c - 2; x <= c + 2; x++) last[y * w + (x + w) % w] = t;
      }
    }
  }
  return out;
}

// A supplied tape of thresholds can exercise the general exchange proof.
// Without one every proposal must be enabled and accepted with certainty.
export function replay({ start, w, h, codes, thresholds }, b, mask) {
  if (
    thresholds && (thresholds.length !== codes.length ||
      !thresholds.every((x) => 0 <= x && x < 1))
  ) throw RangeError('Invalid threshold tape');
  const m = w * h, D = Math.log2(codes.length), depth = depths(codes, w, h);
  const a = start.slice(), rows = new Int32Array(h);
  let n = 0;
  for (let i = 0; i < m; i++) {
    n += a[i];
    rows[Math.floor(i / w)] += a[i];
  }
  const left = (i) => (i % w === 0 ? i + w - 1 : i - 1);
  const right = (i) => (i % w === w - 1 ? i - w + 1 : i + 1);
  const orth = (i) => [left(i), right(i), i - w, i + w].filter((j) => j >= 0 && j < m);
  const gate = (i) => orth(i).some((j) => a[j]);
  const groups = new Map(), film = [], moves = [];
  let eligible = 0;
  for (let t = 0; t < codes.length; t++) {
    const i = codes[t];
    if (i >= m) {
      if (i >= m + 2 * h) throw RangeError('Unknown address');
      const slip = rows[(i - m) >> 1] === w ? i : -1;
      if (!thresholds && slip < 0) throw Error('Blocked slide');
      film.push(slip);
      moves.push(slip);
      continue;
    }
    const delta = (j) => a[j] === a[i] ? -1 : 1;
    const H = delta(left(i)) + delta(right(i));
    const V = (i >= w ? delta(i - w) : 0) + (i + w < m ? delta(i + w) : 0);
    const A = (i >= w ? delta(left(i) - w) : 0) + (i + w < m ? delta(right(i) + w) : 0);
    const sign = 1 - 2 * a[i], parity = ((i % w) + Math.floor(i / w)) % 2;
    // Integer energy difference in units of 1/(4m).
    const cost = m * (4 * (H + V) + A) + 4 * (sign * (m - 2 * n) - 1);
    const enabled = gate(i);
    if (!thresholds && (!enabled || cost > 0)) throw Error('Move requires a decision');
    if (!enabled || (thresholds && thresholds[t] >= Math.exp(-cost / (6 * m)))) {
      film.push(-1);
      moves.push(-1);
      continue;
    }
    const changes = mask ? orth(i).filter((j) => !orth(j).some((k) => k !== i && a[k])) : [];
    const bin = Math.floor(i / b);
    a[i] ^= 1;
    rows[Math.floor(i / w)] += sign;
    n += sign;
    // Increments and mask toggles suffice with the common starting spin.
    const reading = [bin, sign, parity, H, V, A, ...changes].join('/');
    film.push(reading);
    moves.push(i);
    if (!changes.length) {
      eligible++;
      const key = [depth[t], t >> (D - depth[t]), reading].join(':');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(t);
    }
  }
  return { groups, depth, eligible, film, moves, end: a };
}

export function shuffle(trial, b, mask) {
  const a = replay(trial, b, mask), codes = trial.codes.slice();
  let bits = 0, max = 0, first = null;
  for (const g of a.groups.values()) {
    if (g.length > max) {
      max = g.length;
      first = g;
    }
    for (let i = 0; i < g.length; i++) {
      codes[g[i]] = trial.codes[g[g.length - 1 - i]];
      bits += Math.log2(i + 1);
    }
  }
  const other = replay({ ...trial, codes }, b, mask);
  const identical = (x, y) => x.every((s, i) => s === y[i]);
  const checked = identical(a.film, other.film) && identical(a.end, other.end) &&
    identical(a.depth, other.depth);
  return { a, other, bits, first, checked };
}
