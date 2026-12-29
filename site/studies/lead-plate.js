// Use the two actual shader variants. Read the delivered pixels before
// cropping. The camera, including the fixed apertures, is 720 by 450.
import { painter } from '../painter.js?lead';
import { windowSitting } from '../light.js?lead';
import { reader } from './roses-read.js?sill';
import { joint } from '../sill.js';

const w = 720, h = 450, x = 223, y = 148, width = 330, height = 224;
const meter = reader(w, h);
export async function plate(canvas) {
  const lead = canvas.hasAttribute('data-lead');
  const paint = await painter(canvas, true);
  const gl = canvas.getContext('webgl2');
  const bytes = new Uint8Array(4 * w * h), first = new Uint8Array(bytes.length);

  // Wind the strip forwards once per window, so scrubbing in either
  // direction never changes the preparation or winds the clock backwards.
  const sample = windowSitting({ lead });
  const sitting = [0, 48, 84].map((t) => sample(t));
  const visits = [380, 428].map((t) => Array.from({ length: 257 }, (_, i) => sample(t + i / 32)));
  sitting.push(sample(480));

  function expose(frame) {
    paint(frame);
    if (gl.isContextLost() || gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) {
      throw Error('Plate unavailable');
    }
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    const ruby = meter.glass(bytes)?.u, red = meter.pair(bytes);
    if (!red || !Number.isFinite(ruby)) throw Error('Missing red in an aperture');
    return { ruby, joint: red.a.u - joint, spacing: red.b.u - red.a.u };
  }
  function print(target) {
    const image = new ImageData(width, height);
    for (let row = 0; row < height; row++) {
      const start = 4 * ((h - 1 - y - row) * w + x);
      image.data.set(bytes.subarray(start, start + 4 * width), 4 * row * width);
    }
    target.getContext('2d').putImageData(image, 0, 0);
  }
  function compare(i, targets) {
    const a = expose(visits[0][i]);
    first.set(bytes);
    if (targets) print(targets[0]);
    const b = expose(visits[1][i]);
    if (targets) print(targets[1]);
    let count = 0;
    for (let j = 0; j < bytes.length; j += 4) {
      if (first[j] !== bytes[j] || first[j + 1] !== bytes[j + 1] || first[j + 2] !== bytes[j + 2]) count++;
    }
    return { a, b, count };
  }
  return { compare, firstLook: () => sitting.map(expose) };
}
