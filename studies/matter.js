// Equilibrium of the free strip and a separate, displacement-controlled probe.
// The published window still uses ../material.js and its original clock.

function strip(width, height) {
  if (
    !Number.isInteger(width) || width < 4 || width % 2 ||
    !Number.isInteger(height) || height < 2
  ) throw new Error('Use even width ≥ 4 and height ≥ 2');
}

const spin = (mask, r) => 2 * ((mask >> r) & 1) - 1;
function column(mask, H) {
  let ones = 0, signed = 0, vertical = 0;
  for (let r = 0; r < H; r++) {
    const s = spin(mask, r);
    if (s === 1) ones++;
    signed += r % 2 ? -s : s;
    if (r && s === spin(mask, r - 1)) vertical++;
  }
  return { mask, ones, signed, vertical };
}

// Charge the new column's vertical bonds to this edge, even on closure.
// Measure every energy from a perfect checkerboard.
function contact(left, right, H, T) {
  let equal = right.vertical, lost = 0;
  for (let r = 0; r < H; r++) {
    const s = spin(left.mask, r);
    if (s === spin(right.mask, r)) equal++;
    if (r + 1 < H && s !== spin(right.mask, r + 1)) lost++;
  }
  return { equal, weight: Math.exp((lost / 4 - equal) / T) };
}

/**
 * Sum over periodic columns, carrying total population for the global spring.
 * Entries are unnormalised sums of 1, B, B², A and each open-row indicator.
 * The double-precision envelope below keeps exp(M²/(4NT)) finite. Tiny terms
 * can underflow. This is a finite sum evaluated numerically, not a certified
 * enclosure of each last digit.
 */
export function equilibrium(W, H, T) {
  strip(W, H);
  if (W > 96 || H > 3 || !(T >= .25 && T <= 4)) throw new Error('Outside numerical range');
  const N = W * H, stride = 4 + H, masks = 1 << H;
  const cols = Array.from({ length: masks }, (_, m) => column(m, H));
  const edges = cols.map((x) => cols.map((y) => contact(x, y, H, T)));
  const size = masks * (N + 1) * stride;
  let prev = new Float64Array(size), next = new Float64Array(size);
  let z = 0, defects = 0, b2 = 0, open = 0;
  for (const first of cols) {
    prev.fill(0);
    const start = (first.ones * masks + first.mask) * stride;
    prev[start] = 1;
    prev[start + 1] = first.signed;
    prev[start + 2] = first.signed ** 2;
    for (let r = 0; r < H; r++) prev[start + 4 + r] = (first.mask >> r) & 1;
    for (let j = 1; j < W; j++) {
      next.fill(0);
      for (let n = first.ones; n <= first.ones + H * (j - 1); n++) {
        for (let x = 0; x < masks; x++) {
          const i = (n * masks + x) * stride;
          if (prev[i] === 0) continue;
          for (let y = 0; y < masks; y++) {
            const k = ((n + cols[y].ones) * masks + y) * stride;
            const { equal, weight } = edges[x][y];
            const b = j % 2 ? -cols[y].signed : cols[y].signed;
            next[k] += prev[i] * weight;
            next[k + 1] += (prev[i + 1] + b * prev[i]) * weight;
            next[k + 2] += (prev[i + 2] + b * (2 * prev[i + 1] + b * prev[i])) * weight;
            next[k + 3] += (prev[i + 3] + equal * prev[i]) * weight;
            for (let r = 0; r < H; r++) {
              if ((y >> r) & 1) next[k + 4 + r] += prev[i + 4 + r] * weight;
            }
          }
        }
      }
      [next, prev] = [prev, next];
    }
    // n=0 is the isolated, all-small component.
    for (let n = 1; n <= N; n++) {
      const release = Math.exp((2 * n - N) ** 2 / (4 * N * T));
      for (let x = 0; x < masks; x++) {
        const i = (n * masks + x) * stride;
        const { equal, weight } = edges[x][first.mask];
        const w = weight * release;
        z += w * prev[i];
        b2 += w * prev[i + 2];
        defects += w * (prev[i + 3] + equal * prev[i]);
        for (let r = 0; r < H; r++) open += w * prev[i + 4 + r];
      }
    }
  }
  return {
    z,
    local: 1 - defects / (z * W * (2 * H - 1)),
    intensity: b2 / (N * N * z),
    perfect: 2 / z,
    open: open / (H * z),
  };
}

// First departure probability per attempt, starting from either perfect phase.
export function loss(W, H, T) {
  strip(W, H);
  const N = W * H;
  const pay = (d) => Math.exp(-(2 + .75 * d - 1 / N) / T);
  return W / (2 * (N + 2 * H)) * (2 * pay(1) + (H - 2) * pay(2));
}

// One legal sequence growing the translated phase by whole columns.
export function growth(W, H) {
  strip(W, H);
  const s = Array.from({ length: W * H }, (_, i) => (-1) ** (i % W + Math.floor(i / W)));
  const stages = [];
  function record(changed) {
    let B = 0, A = 0, M = 0, lost = 0;
    for (let i = 0; i < W * H; i++) {
      const j = i % W, r = Math.floor(i / W), right = r * W + (j + 1) % W;
      M += s[i];
      B += s[i] * (-1) ** (r + j);
      A += Number(s[i] === s[right]);
      if (r + 1 < H) {
        A += Number(s[i] === s[i + W]);
        lost += Number(s[i] !== s[right + W]);
      }
    }
    stages.push({ s: s.slice(), changed, B, M, A, excess: A - lost / 4 - M * M / (4 * W * H) });
  }
  record(null);
  for (let j = 0; j < W; j++) {
    for (const original of [-1, 1]) {
      for (let r = 0; r < H; r++) {
        if ((-1) ** (r + j) !== original) continue;
        const i = r * W + j;
        s[i] *= -1;
        record(i);
      }
    }
  }
  return stages;
}

// Total slip of one frozen open row of the twelve-site strip, initially 0.
// The external load potential is -force*x or (x-offset)^2 / 2. At release
// remove it, keeping only the possible hidden tether k*x²/2.
export function assay({ k, load, duration, T = 1.5 }) {
  if (
    !(k >= 0 && T > 0) || !Number.isInteger(duration) || duration < 1 ||
    !['spring', 'force'].includes(load)
  ) throw new Error('Invalid loading programme');
  const n = 2 * duration;
  let p = new Float64Array(2 * n + 1), q = new Float64Array(2 * n + 1);
  p[n] = 1;
  const readings = [{ mean: 0, crossings: 0, second: 0 }];
  let crossings = 0;
  for (let t = 0; t < n; t++) {
    // Unit applied force or a unit-stiffness spring held one repeat away.
    const f = t < duration ? 1 : 0;
    const slope = k + (load === 'spring' ? f : 0);
    q.fill(0);
    let mean = 0, second = 0;
    for (let x = -t; x <= t; x++) {
      const b = p[n + x];
      if (!b) continue;
      q[n + x] += b;
      for (const sign of [-1, 1]) {
        const du = slope * (sign * x + .5) - f * sign;
        const moved = b * Math.exp(Math.min(0, -du / T)) / 18;
        q[n + x] -= moved;
        q[n + x + sign] += moved;
        crossings += moved;
      }
    }
    for (let x = -t - 1; x <= t + 1; x++) {
      mean += x * q[n + x];
      second += x * x * q[n + x];
    }
    readings.push({ mean, second, crossings });
    [p, q] = [q, p];
  }
  return readings;
}

// One frozen row, q = 18, or the opportunity clock with q = 2H. Load = pull * T per repeat. Distinguish an untethered
// layer from one with spring energy k*x²/2. lambda is k/T. The third
// sequence propagates the sum of geometric means over *paths* ending at x.
export function distinguish(n, lambda, bin = 1, pull = 1, q = 18) {
  if (
    !Number.isInteger(n) || n < 1 || !Number.isInteger(bin) || bin < 1 || bin % 2 === 0 ||
    !(lambda >= 0 && pull >= 0) || !Number.isInteger(q) || q < 4
  ) {
    throw new Error('Invalid observation');
  }
  const blank = () => new Float64Array(2 * n + 1);
  const d = Math.exp(-pull) / q, u = 1 / q, hold = 1 - d - u;
  let free = blank(), spring = blank(), overlap = blank();
  let a = blank(), b = blank(), c = blank();
  free[n] = spring[n] = overlap[n] = 1;
  for (let t = 0; t < n; t++) {
    a.fill(0);
    b.fill(0);
    c.fill(0);
    for (let x = -t; x <= t; x++) {
      const i = n + x;
      if (!free[i] && !spring[i] && !overlap[i]) continue;
      const down = Math.exp(Math.min(0, -pull + lambda * (x - .5))) / q;
      const up = Math.exp(Math.min(0, pull - lambda * (x + .5))) / q;
      const wait = 1 - down - up;
      a[i - 1] += d * free[i];
      a[i] += hold * free[i];
      a[i + 1] += u * free[i];
      b[i - 1] += down * spring[i];
      b[i] += wait * spring[i];
      b[i + 1] += up * spring[i];
      c[i - 1] += Math.sqrt(d * down) * overlap[i];
      c[i] += Math.sqrt(hold * wait) * overlap[i];
      c[i + 1] += Math.sqrt(u * up) * overlap[i];
    }
    [a, free] = [free, a];
    [b, spring] = [spring, b];
    [c, overlap] = [overlap, c];
  }
  const bins = new Map();
  let affinity = 0, exact = 0;
  for (let x = -n; x <= n; x++) {
    const i = x + n, mark = Math.round(x / bin) * bin;
    affinity += overlap[i];
    exact += Math.min(free[i], spring[i]) / 2;
    if (!bins.has(mark)) bins.set(mark, { mark, free: 0, spring: 0 });
    const sums = bins.get(mark);
    sums.free += free[i];
    sums.spring += spring[i];
  }
  const histogram = [...bins.values()];
  const coarse = histogram.reduce((s, v) => s + Math.min(v.free, v.spring) / 2, 0);
  const floor = (1 - Math.sqrt(Math.max(0, 1 - affinity ** 2))) / 2;
  return { histogram, affinity, floor, exact, coarse };
}
