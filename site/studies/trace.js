import { camera, circuit, compare, image } from './meter.js?accounts';
import { depth, joint } from '../sill.js';
import { period, sitting } from '../light.js?accounts';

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
  context.beginPath();
  context.setLineDash([5, 5]);
  context.moveTo(...image(joint, 0));
  context.lineTo(...image(joint, depth));
  context.lineWidth = 1;
  context.strokeStyle = '#fff7dfcc';
  context.stroke();
  context.setLineDash([]);
  for (const t of [0, period]) {
    if (n <= t) continue;
    const part = readings.slice(t, t + period);
    context.beginPath();
    part.forEach(({ sill }) => context.lineTo(sill.x, sill.y));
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
      row('Nominal ray', result.ideal) + row('Sill', result.sill) +
      row('Sill, held glass', result.heldSill) +
      row('Glass', result.glass) + row('Glass, held', result.heldGlass) + '</tbody></table>' +
      '<p>The two readings fell on opposite sides of the joint in ' + result.opposite.length +
      ' of 48 pairs. Strain differed in ' +
      result.changed +
      ' of 48 pairs.</p><p>Different pixels in the four history comparisons &nbsp; ' + photos.join(', ') +
      '.</p>';
  } catch (e) {
    out.textContent = e.message;
  } finally {
    run.disabled = false;
  }
};
