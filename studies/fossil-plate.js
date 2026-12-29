import { painter } from '../painter.js?lead';
import { states } from '../material.js?accounts';
import { deflection, sunlight } from '../light.js?lead';
import { arm, settle } from '../lead.js';
import { reader } from './roses-read.js?sill';
import { exposures, first, last, read, reference, seconds } from './imprint.js';

const w = 720, h = 450, meter = reader(w, h);
const budget = [1, .2, 1];
const matches = (a, b) => a.every((x, j) => Math.abs(x - b[j]) <= budget[j]);

// The counterfactual is a print to compare with the window. It supplies
// no information to the search, which tries all allowed continuations.
function alternate(path, lead) {
  let q = reference;
  return path.map((s, k) => {
    if (k) q = settle(q, s);
    return {
      sun: sunlight(seconds(first + k)),
      strain: -1 / 3 + (states[s].strain + 1 / 3) / 6,
      bend: deflection(states[s].contacts),
      bow: lead ? arm(q) : 0,
    };
  });
}

export async function develop(canvas, path, report) {
  const lead = canvas.hasAttribute('data-lead');
  const paint = await painter(canvas, true);
  const gl = canvas.getContext('webgl2');
  const bytes = new Uint8Array(w * h * 4);
  const actual = [];
  function photo(frame) {
    paint(frame);
    if (gl.isContextLost() || gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) {
      throw Error('Plate unavailable');
    }
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    const red = meter.glass(bytes), spot = meter.first(bytes);
    if (!red || !spot) throw Error('Missing red');
    return [red.u, red.v, spot.u];
  }
  function print(frame, target) {
    const a = photo(frame);
    const image = new ImageData(330, 224);
    for (let y = 0; y < 224; y++) {
      const j = ((h - 1 - 148 - y) * w + 223) * 4;
      image.data.set(bytes.subarray(j, j + 330 * 4), 330 * 4 * y);
    }
    target.getContext('2d').putImageData(image, 0, 0);
    return a;
  }
  const measured = exposures(lead, (frame) => {
    actual.push(frame);
    return photo(frame);
  });
  const film = [];
  for (const { i, paths } of read(lead, measured, photo, matches)) {
    film[i] = paths;
    if (i % 2 === 0) {
      report(i - first + 1, last - first + 1);
      await new Promise(requestAnimationFrame);
    }
  }
  const other = alternate(path, lead);
  return {
    film,
    show(i, left, right) {
      const a = print(actual[i - first], left), b = print(other[i - first], right);
      return a.map((x, j) => Math.abs(x - b[j]));
    },
  };
}
