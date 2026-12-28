import assert from 'node:assert/strict';
import { depths, replay, sample, shuffle } from '../site/studies/shuffle.js';
import { offer } from '../site/material.js';

// Check each tick by searching through all enclosing intervals explicitly.
function slowDepths({ w, h, codes }) {
  const m = w * h;
  return Array.from(codes, (i, t) => {
    if (i >= m) return 0;
    for (let len = codes.length; len >= 1; len /= 2) {
      const lo = t - t % len;
      let clean = true;
      for (let j = lo; j < lo + len; j++) {
        const x = codes[j];
        if (j === t || x >= m) continue;
        const dx = Math.abs(x % w - i % w), dy = Math.abs(Math.floor(i / w) - Math.floor(x / w));
        if (Math.min(dx, w - dx) <= 2 && dy <= 2) clean = false;
      }
      if (clean) return Math.log2(codes.length / len);
    }
    throw Error('No singleton');
  });
}

// Independent recomputation of all spins, gates, absolute readings,
// energies and acceptance decisions. No delta updates.
function inspect({ w, h, codes, draws, start }, b, gates) {
  const m = w * h, readings = [], spin = start.slice(), moves = [];
  function state() {
    const counts = Array(m / b).fill(0), mask = Array(m).fill(false);
    let H = 0, V = 0, D = 0, N = 0, B = 0;
    for (let i = 0; i < m; i++) {
      const j = i % w === w - 1 ? i - w + 1 : i + 1;
      N += spin[i];
      counts[Math.floor(i / b)] += spin[i];
      B += (2 * spin[i] - 1) * ((i % w + Math.floor(i / w)) % 2 ? -1 : 1);
      H += spin[i] === spin[j];
      mask[i] ||= !!spin[j];
      mask[j] ||= !!spin[i];
      if (i + w < m) {
        V += spin[i] === spin[i + w];
        D += spin[i] === spin[j + w];
        mask[i] ||= !!spin[i + w];
        mask[i + w] ||= !!spin[i];
      }
    }
    return { E: H + V + D / 4 + N * (m - N) / m, obs: [counts, H, V, D, B, gates ? mask : []], mask };
  }
  let before = state();
  for (const [i, k] of codes.entries()) {
    let move = -1;
    if (k < m && before.mask[k]) {
      spin[k] ^= 1;
      const next = state();
      if (draws[i] < Math.exp((before.E - next.E) / 1.5)) {
        move = k;
        before = next;
      } else spin[k] ^= 1;
    } else if (k >= m) {
      const y = ((k - m) >> 1) * w;
      if (spin.slice(y, y + w).every(Boolean)) move = k;
    }
    moves.push(move);
    readings.push([...before.obs, move >= m ? move : -1]);
  }
  return { moves, spin, readings };
}

for (let seed = 1; seed < 40; seed++) {
  const x = sample(4, 3, seed);
  let s = x.start.reduce((s, a, i) => s + (a << i), 0);
  assert.deepEqual(
    replay(x, 4, true).moves,
    Array.from(x.codes, (k, i) => {
      const trial = offer(s, k);
      if (x.draws[i] >= trial.acceptance) return -1;
      s = trial.to;
      return k;
    }),
  );
}
let groups = 0;
for (const [w, h] of [[4, 3], [12, 5], [64, 2], [192, 3], [512, 3]]) {
  for (const mask of [false, true]) {
    const x = sample(w, h, 127);
    const { a, checked } = shuffle(x, w, mask);
    assert.ok(checked);
    assert.deepEqual([...depths(x.codes, w, h)], slowDepths(x));
    const before = inspect(x, w, mask);
    assert.deepEqual(before.moves, a.moves);
    const codes = x.codes.slice();
    for (const g of a.groups.values()) {
      if (g.length >= 2) groups++;
      for (let i = 0; i < g.length; i++) codes[g[i]] = x.codes[g[(i + 1) % g.length]];
    }
    const after = inspect({ ...x, codes }, w, mask);
    assert.deepEqual(before.readings, after.readings);
    assert.deepEqual(before.spin, after.spin);
    const check = replay({ ...x, codes }, w, mask);
    assert.deepEqual(check.groups, a.groups);
    assert.deepEqual(check.moves, after.moves);
  }
}
assert.ok(groups > 5);

for (const seed of [127, 128, 129]) {
  for (const w of [512, 4096]) {
    for (const b of [1, 16, 512, w]) {
      const t = sample(w, 3, seed);
      const y = shuffle(t, b, true), z = shuffle(t, b, false);
      assert.ok(y.checked && z.checked);
      assert.ok(z.bits + 1e-8 >= y.bits);
      if (b === 1) assert.equal(z.bits, 0);
    }
  }
}
console.log('Widths through 4096, both gate readings, independent replay and interval checks passed.');
