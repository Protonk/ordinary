import { camera, circuit, compare, image } from './meter.js';
import { period, sitting } from '../light.js';

const get = (id) => document.getElementById(id);
const run = get('run'), out = get('report'), progress = get('progress');
const context = get('trace').getContext('2d');
const plate = get('plate');
const read = await camera(plate);
read(sitting()(0));
context.drawImage(plate, 0, 0);
const base = context.getImageData(0, 0, 640, 400);
function show(n, readings) {
  context.putImageData(base, 0, 0);
  const [x, y] = image(534, 434, 0);
  context.beginPath();
  context.moveTo(x - 5, y);
  context.lineTo(x + 5, y);
  context.moveTo(x, y - 5);
  context.lineTo(x, y + 5);
  context.lineWidth = 2;
  context.strokeStyle = 'white';
  context.stroke();
  for (const t of [0, period]) {
    if (n <= t) continue;
    const part = readings.slice(t, t + period);
    context.beginPath();
    part.forEach(({ floor }) => context.lineTo(floor.x, floor.y));
    if (part.length === period) context.closePath();
    context.lineWidth = t ? 1.5 : 3.5;
    context.strokeStyle = t ? '#fff7df' : '#251725';
    context.stroke();
  }
  progress.textContent = n + ' of 96 exposures and controls';
}
show(0, []);
run.disabled = false;
run.onclick = async () => {
  run.disabled = true;
  out.replaceChildren();
  try {
    progress.textContent = 'Comparing the two histories…';
    const photos = compare(read);
    const result = await circuit(read, show);
    const row = (name, m) =>
      '<tr><td>' + name + '</td><td>' + m.rms.toFixed(4) + '</td><td>' + m.max.toFixed(4) + '</td></tr>';
    out.innerHTML =
      '<table><thead><tr><th>Distance in pixels</th><th>RMS</th><th>Maximum</th></tr></thead><tbody>' +
      row('Ideal centre', result.centres) + row('Floor', result.floor) +
      row('Floor, held glass', result.heldFloor) +
      row('Glass', result.glass) + row('Glass, held', result.heldGlass) + '</tbody></table>' +
      '<p>Turns around the joint &nbsp; ' + result.turns.join(' and ') + '. Strain differed in ' +
      result.changed +
      ' of 48 pairs.</p><p>Different pixels in the four history comparisons &nbsp; ' + photos.join(', ') +
      '.</p>';
  } catch (e) {
    out.textContent = e.message;
  } finally {
    run.disabled = false;
  }
};
