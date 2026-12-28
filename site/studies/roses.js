// Original geometry of the two roses, preserved at gh-pages 1477022.
// A nominal optical experiment. No readback of material flags or site identities.
export const pitch = 217;
export const height = 458;
export const repeat = 544;
export const expansion = .088;

// Trace a labelled texture point down the incident ray. An offset is the
// undeformed vertical separation from the fixed point of the first repeat.
export function floorAt({ sun: [along, depth], strain }, offset) {
  const h = height + offset * (1 + expansion * strain);
  return [272 + along * h, depth * h];
}

// Forward projection for a fixed viewing rectangle. The shader is a
// backwards sampler. This instrument retains the nominal, unchipped grid.
export function seat(w, h) {
  const ratio = w / h;
  const t = Math.min(1, Math.max(0, (ratio - .5) / 1.05));
  const wide = t * t * (3 - 2 * t);
  const scale = h / Math.max(940, Math.min(1300, 1370 / ratio));
  const centre = 429 + 348 * wide;
  const side = .105 + .695 * wide;
  return ([u, d, elevation = 0]) => {
    const x = u + side * d;
    const a = x - centre, b = 666 - .4 * x + .86 * d - elevation - 437;
    const q = scale / (1 - .0001 * b + .00015 * a);
    return [w / 2 + q * a, h / 2 + q * b];
  };
}

export function visible([x, y], w, h) {
  return x >= 0 && x < w && y >= 0 && y < h;
}

// The measuring apparatus receives only three projected joints (two
// points on each), in order and one pitch apart. No camera parameters.
export function line([[x, y], [u, v]]) {
  return [y - v, u - x, x * v - y * u];
}

function value([a, b, c], [x, y]) {
  return a * x + b * y + c;
}

// A plane homography takes the line d = n + 2s to the pencil of lines
// (1-s) p + s q, up to scale. Fix the relative scaling by the middle joint.
export function ruler(joints) {
  const [p, m, q] = joints.map(line);
  // Solve A p + B q = m in the two best conditioned coordinates.
  const det = (x, y, i, j) => x[i] * y[j] - y[i] * x[j];
  const pairs = [[0, 1], [0, 2], [1, 2]];
  const [i, j] = pairs.sort((a, b) => Math.abs(det(p, q, ...b)) - Math.abs(det(p, q, ...a)))[0];
  const divisor = det(p, q, i, j);
  if (!divisor) throw Error('The joints coincide');
  const A = det(m, q, i, j) / divisor, B = det(p, m, i, j) / divisor;
  return (P) => {
    const u = A * value(p, P), v = B * value(q, P);
    if (u === v) throw Error('The mark is at the horizon');
    return 2 * u / (u - v); // course units from the first joint, not from the wall
  };
}

export function strain(a, b, offset) {
  return (height * (b - a) / (offset * a) - 1) / expansion;
}

// A reader with no joints and no camera, using the antipodes of two
// exposures. Arguments are image points throughout. The first two pairs
// must span distinct rays through the foot of the glass. Their primaries
// with their two antipodes must span a nondegenerate parallelogram.
export function antipodes([A, B], [U, V], oppositeA, oppositeU, offset) {
  const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
  const intersect = (P, Q, R, S) => cross(line([P, Q]), line([R, S]));
  const X = intersect(A, U, oppositeA, oppositeU);
  const Y = intersect(A, oppositeU, oppositeA, U);
  const horizon = cross(X, Y);
  const origin = intersect(A, B, U, V);
  const chart = (point) => {
    const scale = point.reduce((s, v, i) => s + v * horizon[i], 0);
    if (!scale) throw Error('Degenerate rays or parallelogram');
    return point.map((v) => v / scale);
  };
  const O = chart(origin);
  const relative = (p) => chart([...p, 1]).map((x, i) => x - O[i]);
  const a = relative(A), b = relative(B);
  const i = Math.abs(a[0]) > Math.abs(a[1]) ? 0 : 1;
  return strain(a[i], b[i], offset);
}

// d_A in courses must equal a plus an integer n. A mark at signed
// separation offset determines the following complete list of candidates.
export function origins(a, b, offset) {
  const gap = height * (b - a) / offset;
  if (gap <= 0) return [];
  const lo = Math.ceil(gap / (1 + expansion) - a - 1e-10);
  const hi = Math.floor(gap / (1 - expansion) - a + 1e-10);
  const out = [];
  for (let n = lo; n <= hi; n++) out.push({ n, e: strain(a + n, b + n, offset) });
  return out;
}

export function pixelCentre([x, y]) {
  return [Math.floor(x) + .5, Math.floor(y) + .5];
}

// A linear-fractional coordinate with no pole in a pixel takes its
// extrema at corners. Assumes numbered joints and positive depths.
export function interval(read, A, B, offset, n = 1) {
  function corners([x, y]) {
    return [-.5, .5].flatMap((i) => [-.5, .5].map((j) => read([x + i, y + j]) + n));
  }
  const options = corners(A).flatMap((a) => corners(B).map((b) => strain(a, b, offset)));
  return [Math.min(...options), Math.max(...options)];
}

// Independent local extension. Conservative nearest-neighbour smoothing
// on equal intervals with two free ends.
export function diffuse(values, rate) {
  const out = values.slice();
  for (let i = 1; i < values.length; ++i) {
    const flux = rate * (values[i] - values[i - 1]);
    out[i - 1] += flux;
    out[i] -= flux;
  }
  return out;
}

// Dimension of the exact unobservable subspace, for nonempty fixed sets
// of prefix marks. The anchored centre is additional to these marks.
export function hidden(k, marks) {
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  return marks.reduce(gcd, k) - 1;
}

// At most m fixed marks in addition to the anchor. Each starts a
// block of at most r unknown prefix sums, solved from left to right.
export function layout(k, m) {
  const r = Math.ceil(k / m);
  const marks = Array.from({ length: Math.ceil(k / r) }, (_, i) => 1 + i * r);
  return { marks, r };
}
