// Integer enclosure of the 16 x 3 million-attempt example, T=3/2.
// Units of exponent are 1/(4NT) = 1/288. Each complete path has one
// factor per adjacent-column pair, plus the common-strain release factor.

const scale = 10n ** 18n;
const cache = new Map();
function bracket(j) {
  if (cache.has(j)) return cache.get(j);
  if (!Number.isInteger(j) || Math.abs(j) > 8 * 288) throw Error('Coefficient out of range');
  // exp(|j|/288) through degree 80. Every following term is at most
  // half the preceding term, so the tail is bounded by the last term.
  const x = BigInt(Math.abs(j));
  let sum = 1n, term = 1n, den = 1n;
  for (let i = 1n; i <= 80n; i++) {
    term *= x;
    den *= 288n * i;
    sum = sum * 288n * i + term;
  }
  const pair = j < 0
    ? [scale * den / (sum + term), 1n + scale * den / sum]
    : [scale * sum / den, 1n + scale * (sum + term) / den];
  cache.set(j, pair);
  return pair;
}

const pop = [0, 1, 1, 2, 1, 2, 2, 3];
// Integer units 1/(4m). For each triple of columns, collect all
// enabled reversals in its central column, at fixed total population N.
function costs(m, N, weight) {
  const a = new Int32Array(512);
  for (let key = 0; key < 512; key++) {
    const bit = (i) => (key >> i) & 1;
    for (let r = 0; r < 3; r++) {
      const i = 3 + r, axis = [i - 3, i + 3], diag = [];
      if (r > 0) {
        axis.push(i - 1);
        diag.push(i + 2);
      }
      if (r < 2) {
        axis.push(i + 1);
        diag.push(i - 2);
      }
      if (!axis.some(bit)) continue;
      const bond = (j) => bit(i) === bit(j) ? -1 : 1;
      const change = axis.reduce((s, j) => s + 4 * bond(j), 0) + diag.reduce((s, j) => s + bond(j), 0);
      const size = bit(i) ? 2 * N - m - 1 : m - 2 * N - 1;
      a[key] += weight(Math.max(0, change * m + 4 * size));
    }
  }
  return a;
}

export function minimum(w, weight) {
  const m = 3 * w, span = 64 * (m + 1);
  let best = 3_000_000 * w + 1, at = 0;
  let last = new Int32Array(span), next = new Int32Array(span);
  for (let n = 1; n <= m; n++) {
    const fee = costs(m, n, weight);
    // A pair index stores the left column in its high three bits.
    // Hold the first two columns fixed to charge both seam triples at the end.
    for (let p = 0; p < 64; p++) {
      const startN = pop[p >> 3] + pop[p & 7];
      if (startN > n || startN + 3 * (w - 2) < n) continue;
      last.fill(best);
      last[startN * 64 + p] = 0;
      for (let k = 2; k < w; k++) {
        next.fill(best);
        // Exclude prefixes outside the population range that can still reach n.
        const lo = 64 * Math.max(startN, n - 3 * (w - k)),
          hi = 64 * (1 + Math.min(n, startN + 3 * (k - 2)));
        for (let code = lo; code < hi; code++) {
          const v = last[code];
          if (v >= best) continue;
          const pair = code & 63;
          for (let y = 0; y < 8; y++) {
            const j = (code - pair) + 64 * pop[y] + (pair & 7) * 8 + y;
            const c = v + fee[pair * 8 + y];
            if (c < next[j]) next[j] = c;
          }
        }
        const swap = last;
        last = next;
        next = swap;
      }
      for (let k = 0; k < 64; k++) {
        // Now pay for the last and first columns.
        const v = last[n * 64 + k] + fee[k * 8 + (p >> 3)] + fee[(k & 7) * 64 + p];
        if (v < best) {
          best = v;
          at = n;
        }
      }
    }
  }
  return [best, at];
}

// Every term is in units of 10^-6, rounded down from a rational lower enclosure.
export function activity() {
  return minimum(16, (j) => Number(bracket(-j)[0] / (scale / 1000000n)));
}

export function slipBound() {
  const bit = (x, r) => x >> r & 1;
  const pop = (x) => bit(x, 0) + bit(x, 1) + bit(x, 2);
  const columns = Array.from({ length: 8 }, (_, i) => i);
  const edges = columns.map((x) =>
    columns.map((y) => {
      let exponent = 0;
      for (let r = 0; r < 3; r++) {
        if (bit(x, r) === bit(y, r)) exponent -= 4;
        if (r === 2) continue;
        if (bit(x, r) === bit(x, r + 1)) exponent -= 4;
        if (bit(x, r) !== bit(y, r + 1)) exponent++;
      }
      return bracket(48 * exponent);
    })
  );

  let partition = 0n, rows = 0n;
  for (const first of columns) {
    // Keys encode population, last column, and the still-open rows.
    let table = new Map([[64 * pop(first) + 8 * first + first, [1n, 1n]]]);
    for (let t = 1; t < 16; t++) {
      const next = new Map();
      for (const [code, [lo, hi]] of table) {
        const prev = code >> 3 & 7;
        for (const y of columns) {
          const [a, b] = edges[prev][y];
          const to = 64 * ((code >> 6) + pop(y)) + 8 * y + (code & y);
          const pair = next.get(to) ?? [0n, 0n];
          pair[0] += a * lo;
          pair[1] += b * hi;
          next.set(to, pair);
        }
      }
      table = next;
    }
    for (const [code, [lo, hi]] of table) {
      const total = code >> 6;
      if (!total) continue;
      const [a, b] = edges[code >> 3 & 7][first];
      const [c, d] = bracket((2 * total - 48) ** 2);
      partition += lo * a * c;
      rows += hi * b * d * BigInt(pop(code));
    }
  }
  return [2_000_000n * rows, 54n * partition];
}
