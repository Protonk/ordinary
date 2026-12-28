// deno run experiments/matter.mjs or node experiments/matter.mjs
import { episodes } from '../site/studies/matter-episodes.js';
import assert from 'node:assert/strict';
import './matter-cert.mjs';
import { moves, offer, states } from '../site/material.js';
import { assay, distinguish, equilibrium, growth, loss } from '../site/studies/matter.js';

const near = (a, b, tol = 1e-9) => {
  assert.ok(
    Number.isFinite(a) && Number.isFinite(b) &&
      Math.abs(a - b) <= tol * Math.max(1e-24, Math.abs(a), Math.abs(b)),
    a + ' differs from ' + b,
  );
};

// Independent whole-strip sum. Include all small in the gap check.
function direct(W, H, Ts) {
  const N = W * H;
  const rows = Array.from({ length: H }, (_, r) => Array.from({ length: W }, (_, j) => r * W + j));
  const base = (N + W * (H - 1)) / 4;
  let coexist = 0;
  const sums = Ts.map(() => ({ z: 0, local: 0, intensity: 0, perfect: 0, open: 0, hazard: 0 }));
  for (let a = 0; a < 2 ** N; a++) {
    const s = Array.from({ length: N }, (_, i) => (a >> i) & 1 ? 1 : -1);
    const M = s.reduce((x, y) => x + y, 0), e = M / N;
    let E = 0, A = 0, B = 0, gates = 0;
    for (const [r, row] of rows.entries()) {
      if (row.every((i) => s[i] > 0)) gates++;
      for (let j = 0; j < W; j++) {
        const v = s[row[j]], l = (j + W - 1) % W;
        if (v === s[row[l]]) A++;
        if (r) {
          A += Number(v === s[rows[r - 1][j]]);
          E += Number(v === s[rows[r - 1][l]]) / 4;
        }
        B += v * (-1) ** (r + j);
        E += (v - e) ** 2 / 4;
      }
    }
    E += A;
    assert.ok(Math.abs(B) + Math.abs(M) <= N);
    assert.ok(Math.abs(B) + W * gates <= N);
    if (gates > 0 && 3 * Math.abs(B) >= 2 * N) coexist++;
    assert.ok(E - base >= A / 2 - 1e-9);
    if (W === 4 && H === 3) {
      near(E, states[a].energy);
      assert.equal(B, states[a].bragg);
      assert.equal(!!gates, states[a].flow);
    }
    if (!a) continue;
    Ts.forEach((T, i) => {
      const d = sums[i], p = Math.exp((base - E) / T);
      d.z += p;
      d.local += p * (1 - A / (W * (2 * H - 1)));
      d.intensity += p * (B / N) ** 2;
      d.perfect += p * (A === 0);
      d.open += p * gates / H;
      if (Math.abs(B) === N - 2 && M === 2) d.hazard += p / (2 * (N + 2 * H));
    });
  }
  if (H <= 3) assert.equal(coexist, H === 3 ? 6 : 0);
  Ts.forEach((T, i) => {
    const a = equilibrium(W, H, T), b = sums[i];
    near(a.z, b.z);
    near(loss(W, H, T), b.hazard);
    for (const k of ['local', 'intensity', 'perfect', 'open']) near(a[k], b[k] / b.z);
  });
}
for (const [w, h] of [[4, 2], [6, 2], [4, 3], [6, 3], [8, 2]]) direct(w, h, [.25, .5, 1.5, 4]);
console.log('Whole strips match column sums and loss rates up to 18 sites.');
const seen = new Set([1]);
for (const v of seen) {
  for (const w of moves[v]) {
    seen.add(w);
    assert.ok(moves[w].includes(v));
  }
}
assert.equal(seen.size, 4095);
assert.ok(!seen.has(0));
// Two opposite slips or two blocked attempts, same optical history.
assert.equal(offer(250, 14).slip, 1);
assert.equal(offer(250, 15).slip, -1);
assert.equal(offer(250, 12).acceptance, 0);
assert.equal(offer(250, 13).acceptance, 0);

// Check constructive path through the periodic seam.
for (const W of [4, 6, 16, 30]) {
  for (const H of [2, 3, 4, 7]) {
    const N = W * H, path = growth(W, H);
    assert.equal(path.length, N + 1);
    path.forEach(({ s, B, A, excess, changed }, t) => {
      assert.equal(B, N - 2 * t);
      assert.ok(excess >= A / 2 - 1e-12 && excess < 4 * H);
      if (t % H === 0) assert.equal(A, t && t < N ? 2 * H : 0);
      if (!t) return;
      const prev = path[t - 1].s;
      assert.deepEqual(prev.map((v, i) => i === changed ? -v : v), s);
      const i = changed, r = Math.floor(i / W), j = i % W;
      assert.ok([r * W + (j + 1) % W, r * W + (j + W - 1) % W, i - W, i + W].some((k) => prev[k] === 1));
    });
  }
}
console.log('Every step growing the translated phase was enabled.');

// Enumerate displacement paths, comparing with the mass and overlap updates.
function branch(x, k, f, K, T) {
  const E = (y) => (K + k) * y * y / 2 - f * y;
  const p = [-1, 1].map((d) => Math.min(1, Math.exp((E(x) - E(x + d)) / T)) / 18);
  return [p[0], 1 - p[0] - p[1], p[1]];
}
for (const k of [.0001, .01, .5, 2]) {
  for (const load of ['force', 'spring']) {
    const T = 1.5;
    const rows = assay({ load, duration: 4, T, k });
    const book = rows.map(() => ({ mean: 0, second: 0, crossings: 0 }));
    const walk = (t, x, p, c) => {
      const rec = book[t];
      rec.mean += x * p;
      rec.second += x * x * p;
      rec.crossings += c * p;
      if (t === 8) return;
      branch(x, k, +(t < 4), +(t < 4 && load === 'spring'), T).forEach((v, j) =>
        walk(t + 1, x + j - 1, p * v, c + Math.abs(j - 1))
      );
    };
    walk(0, 0, 1, 0);
    for (let i = 0; i < rows.length; i++) {
      for (const key of Object.keys(rows[i])) near(rows[i][key], book[i][key]);
    }
  }
  for (const pull of [0, 1]) {
    const bins = new Map();
    let affinity = 0, pathTV = 0;
    const visit = (t, x, p, q) => {
      if (t === 8) {
        affinity += Math.sqrt(p * q);
        pathTV += Math.abs(p - q) / 2;
        if (!bins.has(x)) bins.set(x, [0, 0]);
        bins.get(x)[0] += p;
        bins.get(x)[1] += q;
        return;
      }
      const f = branch(x, 0, pull, 0, 1), g = branch(x, k, pull, 0, 1);
      for (let a = 0; a < 3; a++) visit(t + 1, x + a - 1, p * f[a], q * g[a]);
    };
    visit(0, 0, 1, 1);
    const r = distinguish(8, k, 3, pull);
    near(r.affinity, affinity);
    near(r.exact, [...bins.values()].reduce((v, [p, q]) => v + Math.min(p, q) / 2, 0));
    assert.ok(pathTV <= k * 8 ** 1.5 / Math.sqrt(96));
    assert.ok(
      r.floor <= (1 - pathTV) / 2 + 1e-12 && (1 - pathTV) / 2 <= r.exact + 1e-12 &&
        r.exact <= r.coarse + 1e-12,
    );
  }
}
const q = 18;
for (const n of [24, 180, 360]) {
  const a = assay({ load: 'force', k: 0, T: 1, duration: n });
  near(a[n].mean, n * (1 - Math.exp(-1)) / q);
  near(a[2 * n].mean, a[n].mean);
  near(a[2 * n].second - a[n].second, 2 * n / q);
  const k = .5 / n;
  const b = assay({ load: 'force', k, T: 1, duration: n });
  const lower = k * ((1 - Math.exp(-.5)) / q * n * (n - 1) / 2 - n / 2) / (Math.E * q);
  assert.ok(a[n].mean - b[n].mean >= lower);
  assert.ok(b[n].second - b[n].mean ** 2 <= 2 * n / q);
}
console.log('Free, spring and release trials agree with direct path sums and drift bounds.');
for (const w of [4, 8, 16, 32, 64, 96]) {
  const { local, intensity, perfect, open } = equilibrium(w, 3, 1.5);
  console.log({ w, local, intensity, perfect, open });
}
for (const k of [.001, .05, .15]) {
  const { floor, exact, coarse } = distinguish(900, k, 9);
  console.log({ k, pathLower: floor, endpoint: exact, roundedEndpoint: coarse });
}

// Compare a full evolving (spins, travel) law with the random opportunity
// clock (spins, K) followed by the q=6 displacement law. The marked row is
// the middle one. Both recurrences integrate out the other two displacements.
function liftedLaw(start, n, lambda, pull, clock) {
  const stride = 2 * n + 1;
  let law = new Map([[start * stride + n, 1]]);
  for (let t = 0; t < n; t++) {
    const next = new Map();
    const add = (i, p) => {
      if (p) next.set(i, (next.get(i) ?? 0) + p);
    };
    for (const [i, mass] of law) {
      const s = Math.floor(i / stride), x = i % stride - n;
      const p = mass / 18;
      for (let j = 0; j < 18; j++) {
        const { to, slip, acceptance } = offer(s, j);
        if (j < 12) {
          add(i + stride * (to - s), p * acceptance);
          add(i, p * (1 - acceptance));
        } else if (clock) {
          add(i + Number(!!(states[s].bands & 2)), p);
        } else if (slip && (j === 14 || j === 15)) {
          const potential = (v) => lambda * v ** 2 / 2 - pull * v;
          const accepted = Math.min(1, Math.exp(potential(x) - potential(x + slip)));
          add(i + slip, p * accepted);
          add(i, p * (1 - accepted));
        } else add(i, p);
      }
    }
    law = next;
  }
  const marginal = new Float64Array(stride);
  for (const [i, mass] of law) marginal[i % stride] += mass;
  near(marginal.reduce((s, p) => s + p, 0), 1);
  return marginal;
}
for (const start of [250, 122]) {
  const n = 6, lambda = .7;
  const ticks = liftedLaw(start, n, lambda, 0, true);
  for (const pull of [0, 1]) {
    const law = liftedLaw(start, n, lambda, pull, false);
    const mix = new Float64Array(2 * n + 1);
    mix[n] = ticks[n];
    for (let k = 1; k <= n; k++) {
      for (const { mark, spring } of distinguish(k, lambda, 1, pull, 6).histogram) {
        mix[mark + n] += ticks[n + k] * spring;
      }
    }
    law.forEach((v, i) => near(v, mix[i]));
  }
}
console.log('The opportunity clock reproduces marked travel with all sizes evolving.');

for (const T of [.25, .5, .8, 1.5, 2, 4]) {
  for (const matches of [10, 11, 12]) {
    const { occupancy, mean, curve } = episodes(T, matches, 100);
    if (matches === 12) {
      near(occupancy, equilibrium(4, 3, T).perfect);
      near(mean, 1 / loss(4, 3, T));
    }
    for (let n = 0; n < 100; n++) {
      const { snapshot, entry } = curve[n];
      const difference = snapshot - curve[n + 1].snapshot;
      near(entry / mean, difference, 5e-7);
      if (matches === 12) {
        near(entry, (1 - loss(4, 3, T)) ** n);
        near(entry, snapshot);
      }
    }
  }
}
console.log('Entry and random-sighting survival curves obey the stationary difference identity.');
