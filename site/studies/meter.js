// Post-sitting instrument. Nothing here is imported by the moving picture.
import { painter } from '../painter.js?waves';
import { period, sitting, sunlight } from '../light.js?accounts';
import { states } from '../material.js';
import { pair } from './histories.js';
import { joint, seat } from '../sill.js';
import { ray, reader } from './roses-read.js?sill';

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

export const { image } = seat(width, height);

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function compareLaps(samples, field) {
  const ds = samples.slice(0, period).map((m, i) => distance(m[field], samples[i + period][field]));
  return { rms: Math.sqrt(ds.reduce((s, x) => s + x * x, 0) / period), max: Math.max(...ds) };
}
export async function circuit(read, progress = () => {}) {
  const sample = sitting(), readings = [];
  const { first, glass } = reader(width, height);
  for (let t = 0; t < 2 * period; t++) {
    const data = sample(t);
    const frame = read(data);
    const held = read({ ...data, strain: readings[0]?.strain ?? data.strain });
    const [x, y] = image(...ray(data));
    const reading = {
      t,
      strain: data.strain,
      sill: first(frame),
      glass: glass(frame),
      ideal: { x, y },
      heldSill: first(held),
      heldGlass: glass(held),
    };
    if (!reading.sill || !reading.glass || !reading.heldSill || !reading.heldGlass) {
      throw Error('The reader lost the red patch at second ' + t + '.');
    }
    readings.push(reading);
    if (t % 4 === 3) {
      progress(t + 1, readings);
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  const earlier = readings.slice(0, period);
  return {
    changed: earlier.filter((m, i) => m.strain !== readings[i + period].strain).length,
    opposite: earlier.filter((m, i) => (m.sill.u - joint) * (readings[i + period].sill.u - joint) < 0).map(
      (m) => m.t,
    ),
    ideal: compareLaps(readings, 'ideal'),
    sill: compareLaps(readings, 'sill'),
    heldSill: compareLaps(readings, 'heldSill'),
    glass: compareLaps(readings, 'glass'),
    heldGlass: compareLaps(readings, 'heldGlass'),
  };
}
