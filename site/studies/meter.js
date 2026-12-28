// Post-sitting instrument. Nothing here is imported by the moving picture.
import { painter } from '../painter.js';
import { period, sitting, sunlight } from '../light.js';
import { states } from '../material.js';
import { pair } from './histories.js';

const width = 640, height = 400;
export async function camera(canvas) {
  const paint = await painter(canvas, true);
  const gl = canvas.getContext('webgl2');
  return (data) => {
    paint(data);
    if (gl.drawingBufferWidth !== width || gl.drawingBufferHeight !== height) {
      throw Error('The meter needs a 640 × 400 pixel plate');
    }
    const frame = new Uint8Array(4 * width * height);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, frame);
    return frame;
  };
}

// Compare decoded pixels, including the background. Also check that
// photographs at this resolution distinguish all possible site counts.
export function compare(read) {
  const times = [0, 1, 2, 3];
  const different = (a, b) => a.some((v, j) => v !== b[j]);
  return times.map((t) => {
    const take = (strain) => read({ sun: sunlight(t), strain });
    const [a, b] = pair.map((p) => take(states[p[t]].strain));
    let mismatches = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) mismatches++;
    }
    const calibration = [];
    for (let n = 5 - t; n <= 5 + t; n++) {
      const c = take((n - 6) / 6);
      if (calibration.some((prev) => !different(c, prev))) {
        throw Error('Two populations share a photograph');
      }
      calibration.push(c);
    }
    return mismatches;
  });
}

// Invert the fixed seat at 8:5. Read red excess in two moving apertures,
// each cut to 32 glass units around the undeformed central medallion.
function cameraPoint(x, y) {
  const a = (x - width / 2) * 940 / height, b = (y - height / 2) * 940 / height;
  const f = 1 + .00010 * b - .00015 * a;
  return [777 + a / f, 437 + b / f];
}
export function image(u, d, h) {
  const a = u + .8 * d - 777, b = 666 - .4 * (u + .8 * d) + .86 * d - h - 437;
  const f = (1 - .00010 * b + .00015 * a) * 940 / height;
  return [width / 2 + a / f, height / 2 + b / f];
}

function readRed(frame, [along, depth], floor) {
  const origin = floor ? image(272 + 458 * along, 458 * depth, 0) : image(272, 0, 458);
  let w = 0, xw = 0, yw = 0;
  for (let y = Math.floor(origin[1]) - 38; y <= origin[1] + 38; y++) {
    for (let x = Math.floor(origin[0]) - 38; x <= origin[0] + 38; x++) {
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const [a, b] = cameraPoint(x + .5, y + .5);
      const z = 666 - .4 * a - b;
      const d = floor ? -z / .86 : 0;
      const h = floor ? d / depth : z;
      const u = a - .8 * d - (floor ? along * h : 0);
      if ((u - 272) ** 2 + (h - 458) ** 2 > 32 ** 2) continue;
      const i = 4 * (x + width * (height - 1 - y));
      const score = Math.max(0, frame[i] - Math.max(frame[i + 1], frame[i + 2]) - 24);
      w += score;
      xw += (x + .5) * score;
      yw += (y + .5) * score;
    }
  }
  if (!w) throw Error('Red lost');
  return { x: xw / w, y: yw / w, weight: w };
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function compareLaps(samples, field) {
  const ds = samples.slice(0, period).map((m, i) => distance(m[field], samples[i + period][field]));
  return { rms: Math.sqrt(ds.reduce((s, x) => s + x * x, 0) / period), max: Math.max(...ds) };
}
function winding(path) {
  const [u, v] = image(534, 434, 0);
  const angles = path.map(({ x, y }) => Math.atan2(y - v, x - u));
  let total = 0;
  for (let j = 0; j < angles.length; j++) {
    const d = angles[(j + 1) % angles.length] - angles[j];
    total += Math.atan2(Math.sin(d), Math.cos(d));
  }
  return Math.round(total / (2 * Math.PI));
}
export async function circuit(read, progress = () => {}) {
  const sample = sitting(), readings = [];
  for (let t = 0; t < 2 * period; t++) {
    const data = sample(t);
    const frame = read(data);
    const held = read({ ...data, strain: readings[0]?.strain ?? data.strain });
    const [x, y] = image(272 + 458 * data.sun[0], 458 * data.sun[1], 0);
    const floor = readRed(frame, data.sun, true);
    const glass = readRed(frame, data.sun, false);
    readings.push({
      t,
      strain: data.strain,
      floor,
      glass,
      centre: { x, y },
      heldFloor: readRed(held, data.sun, true),
      heldGlass: readRed(held, data.sun, false),
    });
    if (t % 4 === 3) {
      progress(t + 1, readings);
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  return {
    turns: [0, period].map((t) => winding(readings.slice(t, t + period).map((m) => m.floor))),
    changed: readings.slice(0, period).filter((m, i) => m.strain !== readings[i + period].strain).length,
    centres: compareLaps(readings, 'centre'),
    floor: compareLaps(readings, 'floor'),
    heldFloor: compareLaps(readings, 'heldFloor'),
    glass: compareLaps(readings, 'glass'),
    heldGlass: compareLaps(readings, 'heldGlass'),
  };
}
