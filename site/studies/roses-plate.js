import { sitting } from '../light.js?accounts';
import { painter } from '../painter.js?waves';
import { diffuse, hidden, layout } from './roses.js';
import { estimate, ray, reader } from './roses-read.js?sill';
import { depth, joint, seat } from '../sill.js';

const wideReader = reader(640, 400);
const readers = new Map([[640, wideReader]]);

const get = (id) => document.getElementById(id);
const canvas = get('view'), image = canvas.getContext('2d'), raw = get('camera');
const probe = sitting();
const samples = Array.from({ length: 1536 }, (_, i) => probe(i / 32));
const fmt = (x) => Math.abs(x) < 1e-9 ? '0.000' : (x > 0 ? '+' : '') + x.toFixed(3);
let paint = null;

function controls() {
  const k = +get('count').value;
  get('reach').max = k;
  const m = +get('reach').value;
  get('pieces').textContent = k;
  get('marks').textContent = m;
  let row = Array.from({ length: k }, (_, i) => +(i === k - 1));
  const grid = get('pulse');
  grid.style.gridTemplateColumns = 'repeat(' + k + ',1fr)';
  grid.replaceChildren();
  for (let t = 0; t <= k - m; t++) {
    row.forEach((v, i) => {
      const cell = document.createElement('span');
      cell.className = (v ? 'sent' : 'zero') + (i === m - 1 ? ' end' : '');
      cell.textContent = v ? '•' : '0';
      cell.title = 'Step ' + t + ', piece ' + (i + 1) + ', difference ' + v;
      grid.append(cell);
    });
    if (t < k - m) row = diffuse(row, .25);
  }
  const delta = row.slice(0, m).reduce((s, x) => s + x, 0);
  get('trade').textContent = 'The first difference reaches the measured sum at step ' + (k - m) +
    '. Its size is ' + (delta === 1 ? '1' : '1 / ' + (1 / delta).toLocaleString('en-US')) + '.';
  const lost = hidden(k, [m]);
  const { marks, r } = layout(k, m);
  get('fast').textContent = 'Allow up to ' + m + (m === 1 ? ' mark' : ' marks') + ' anywhere. Use ' +
    marks.join(', ') + ' for recovery in ' + r + (r === 1 ? ' exposure.' : ' exposures.');
  get('alone').textContent = 'Keep only mark ' + m + ' and the anchor. ' +
    (lost
      ? (lost === 1 ? 'One mode stays' : lost + ' modes stay') + ' hidden forever.'
      : k + ' exact exposures suffice and fewer cannot.');
}
for (const id of ['count', 'reach']) get(id).oninput = controls;
controls();

function capture(w, h, data) {
  raw.style.width = w + 'px';
  raw.style.height = h + 'px';
  paint(data, { plain: !get('worked').checked, smooth: !get('worn').checked });
  const gl = raw.getContext('webgl2');
  if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) throw Error('Wrong plate size');
  const frame = new Uint8Array(4 * w * h);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, frame);
  return frame;
}

function stroke(colour, thickness = 1.5) {
  image.lineWidth = thickness + 2;
  image.strokeStyle = '#14111bbb';
  image.stroke();
  image.lineWidth = thickness;
  image.strokeStyle = colour;
  image.stroke();
}
function guides(project, points, red) {
  image.setLineDash([6, 5]);
  image.beginPath();
  image.moveTo(...project.image(joint, 0));
  image.lineTo(...project.image(joint, depth));
  stroke('#fff7e7bb', 1);
  image.setLineDash([]);
  for (const [x, y] of points) {
    image.beginPath();
    image.arc(x, y, 11, 0, Math.PI * 2);
    stroke('white');
  }
  if (red) {
    for (const { x, y } of [red.a, red.b]) {
      image.beginPath();
      image.moveTo(x - 5, y);
      image.lineTo(x + 5, y);
      image.moveTo(x, y - 5);
      image.lineTo(x, y + 5);
      stroke('#ffff9b', 2);
    }
  }
}

function update() {
  const i = +get('phase').value, data = samples[i];
  const [w, h] = get('seat').value.split(',').map(Number);
  get('second').textContent = (i / 32).toFixed(5).replace(/0{1,2}$/, '');
  canvas.width = w;
  canvas.height = h;
  const project = seat(w, h);
  const points = [0, 1].map((j) => project.image(...ray(data, j)));
  const [a, b] = points.map((p) => project.sill(...p)[0]);
  let measured = null;
  if (paint) {
    const frame = capture(w, h, data);
    image.drawImage(raw, 0, 0);
    if (!readers.has(w)) readers.set(w, reader(w, h));
    measured = readers.get(w).pair(frame);
  }
  if (get('guides').checked || !paint) guides(project, points, measured);
  const results = [
    'Displayed strain <strong>' + fmt(data.strain) + '</strong>',
    'From the rays ' + fmt(estimate(a, b)),
    measured ? 'From red ' + fmt(measured.e) : 'No colour reading.',
  ];
  if (!paint) results.push('Ideal geometry only. The photograph needs WebGL 2.');
  get('results').innerHTML = results.map((p) => '<span>' + p + '</span>').join('');
}

function selectTrial(t) {
  get('phase').value = t * 32;
  get('seat').selectedIndex = 0;
  get('guides').checked = true;
  update();
}

function test(select = true) {
  const table = document.createElement('table');
  table.innerHTML =
    '<thead><tr><th>Second</th><th>Displayed</th><th>From red</th><th>Pass</th></tr></thead>';
  const body = table.createTBody();
  let passed = 0;
  for (let t = 19.5; t <= 27.5; t++) {
    const data = samples[32 * t];
    const measured = wideReader.pair(capture(640, 400, data));
    const pass = measured && Math.abs(measured.e - data.strain) < 1 / 12;
    if (pass) passed++;
    const row = body.insertRow();
    row.innerHTML = '<td><button>' + t + '</button></td><td>' + fmt(data.strain) + '</td><td>' +
      (measured ? fmt(measured.e) : 'Lost') + '</td><td>' + (pass ? 'Yes' : 'No') + '</td>';
    row.querySelector('button').onclick = () => {
      selectTrial(t);
      get('view').scrollIntoView({ block: 'center' });
    };
  }
  get('table').replaceChildren(table);
  const pane = get('worked').checked ? 'Worked glass' : 'Plain glass';
  const sill = get('worn').checked ? 'worn stone' : 'smooth stone';
  get('summary').textContent = pane + ', ' + sill + ' · ' + passed +
    ' / 9 passed. Select a time to see the plate.';
  if (select) selectTrial(21.5);
  else update();
}

for (const id of ['phase', 'seat', 'guides']) get(id).oninput = update;
try {
  paint = await painter(raw, true, true);
  get('test').onclick = () => test();
  get('test').disabled = false;
  for (const id of ['worked', 'worn']) {
    get(id).onchange = () => get('table').childElementCount ? test(false) : update();
  }
} catch (error) {
  get('summary').textContent = 'The pixel test requires WebGL 2.';
  console.warn(error);
}
update();
