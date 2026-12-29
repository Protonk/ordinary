// Render the actual public clock at consecutive settled exposures.
// Publish only a crop and two measurements of the delivered RGBA.
import { painter } from '../painter.js?ruby';
import { windowSitting } from '../light.js?ruby';
import { joint, seat } from '../sill.js';
import { reader } from './roses-read.js?sill';
import { calibration, decode, phases, quietPhases, visits } from './ruby.js';

export async function plate(canvas) {
  canvas.setAttribute('data-ruby', '');
  const paint = await painter(canvas, true);
  const gl = canvas.getContext('webgl2');
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const bytes = new Uint8Array(4 * w * h);
  const meter = reader(w, h);
  const [x, y] = seat(w, h).image(joint, 29).map(Math.round);

  function photograph({ sun, strain, bend }) {
    paint({ sun, strain, bend });
    if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) throw Error('Plate resized');
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    const v = meter.glass(bytes)?.v, u = meter.first(bytes)?.u;
    if (![v, u].every(Number.isFinite)) throw Error('No red in a calibration aperture');
    return { u, v };
  }

  function crop() {
    const picture = new ImageData(136, 80);
    for (let j = 0; j < picture.height; j++) {
      const start = 4 * ((h - 1 - y + 40 - j) * w + x - 68);
      picture.data.set(bytes.subarray(start, start + 4 * picture.width), 4 * picture.width * j);
    }
    return picture;
  }

  const ref = calibration(photograph);
  function record(ruby) {
    const sample = windowSitting({ ruby });
    return visits.map((start) => {
      const shots = phases.map((_, i) => {
        const reading = photograph(sample(start + 8 * i));
        return { ...reading, image: i === 0 || i === phases.length - 1 ? crop() : null };
      });
      return { start, shots, readings: decode(ref, shots, ruby) };
    });
  }

  // Give both readers the very same photographs. Independently check
  // whether the zero-bend control would actually have produced them.
  function quiet() {
    const responsive = windowSitting(), control = windowSitting({ ruby: false });
    let different = 0;
    const shots = quietPhases.map((_, i) => {
      const seconds = 540 + 8 * i;
      const reading = photograph(responsive(seconds));
      const image = crop(), printed = bytes.slice();
      photograph(control(seconds));
      for (let j = 0; j < bytes.length; j += 4) {
        if (printed[j] !== bytes[j] || printed[j + 1] !== bytes[j + 1] || printed[j + 2] !== bytes[j + 2]) {
          different++;
        }
      }
      return { ...reading, image };
    });
    return { shots, different };
  }

  return { record, ref, quiet };
}
