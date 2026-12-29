// Widen the strip in groups of four columns. Count the thermal mass
// that finishes within one sweep *before* any exterior flip or slip.
// Along a qualifying history there are only two live configurations.
// Use ordinary floating point for this plot. The bounds below use integers.
export function prepare(w, tiled) {
  if (!Number.isSafeInteger(w) || w < 4 || w % 4) {
    throw RangeError('Expected complete sets of four columns');
  }
  const start = new Uint8Array(3 * w);
  if (tiled) { for (let c = 0; c < w; c++) start[c % 2 ? c : w + c] = 1; }
  start[w] = 1;
  return { start, i: 2 * w, j: 3 * w - 1 };
}

export function rates(w, start) {
  const m = 3 * w, n = start.reduce((x, b) => x + b, 0);
  const rates = new Float64Array(m);
  for (let k = 0; k < m; k++) {
    const l = k % w ? k - 1 : k + w - 1, r = k % w === w - 1 ? k - w + 1 : k + 1;
    const up = k >= w, down = k < 2 * w;
    if (!start[l] && !start[r] && !(up && start[k - w]) && !(down && start[k + w])) continue;
    const cost = (b) => start[b] === start[k] ? -1 : 1;
    const dh = cost(l) + cost(r) + (up ? cost(k - w) : 0) + (down ? cost(k + w) : 0);
    const dd = (up ? cost(l - w) : 0) + (down ? cost(r + w) : 0);
    const de = dh + dd / 4 + ((1 - 2 * start[k]) * (m - 2 * n) - 1) / m;
    rates[k] = Math.exp(-Math.max(0, de) / 1.5) / (m + 6);
  }
  let hold = 1 - rates.reduce((a, b) => a + b, 0);
  for (let r = 0; r < m; r += w) if (start.subarray(r, r + w).every(Boolean)) hold -= 2 / (m + 6);
  return { rates, hold };
}

export function quiet(w, tiled, write, n = 3 * w + 6) {
  const { start, i, j } = prepare(w, tiled);
  // Writing starts after i grew. Erasing starts with j large and shut.
  const [a, b] = write ? [i, j] : [j, i];
  start[a] = 1;
  const first = rates(w, start);
  start[b] = 1;
  const second = rates(w, start);
  let one = 1, both = 0, done = 0;
  for (let step = 0; step < n; step++) {
    done += both * second.rates[a];
    // Losing a from 'one' fails the write. On erasure a is blocked there.
    [one, both] = [
      one * first.hold + both * second.rates[b],
      one * first.rates[b] + both * second.hold,
    ];
  }
  return done;
}

// Tiled specimen only. Joint upper bound on success with fewer than
// k distinct exterior groups touched, at any deadline. See studies/fossil.md.
// A write needs j then i. A release needs some neighbour of j then j.
export function few(w, k, write) {
  if (!Number.isSafeInteger(w) || w < 4 || w % 4 || !Number.isSafeInteger(k) || k < 1) {
    throw RangeError('Invalid group count');
  }
  const B = w / 4 - 1;
  if (k > B) return [1n, 1n];
  const n = BigInt(k) * (BigInt(k) + 1n) * (write ? 1n : 3n);
  const d = 2n * BigInt(B - k + 2) ** 2n;
  return [n < d ? n : d, d];
}
