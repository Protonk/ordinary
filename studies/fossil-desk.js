import { bit } from '../material.js';
import { chainBound, circuit, support, unit } from './fossil.js';
import { quiet } from './exterior.js';
import { change, choices, ideal, seconds } from './imprint.js';
import { develop } from './fossil-plate.js';

const get = (id) => document.getElementById(id);
const ratio = (n, d = unit) => Number(n) / Number(d);
const pct = (x, d = 2) => (100 * x).toFixed(d) + '%';
const cells = (tr, values) => {
  while (tr.cells.length > 1) tr.deleteCell(1);
  for (const x of values) tr.insertCell().textContent = x;
};
function label(control, id, value) {
  get(id).textContent = value;
  get(control).setAttribute('aria-valuetext', value);
}
function watch(control, update) {
  get(control).oninput = () => update(Number(get(control).value));
  get(control).disabled = false;
  get(control).oninput();
}

for (const [k, name] of ['Start', '8 grows', '11 grows', '8 returns'].entries()) {
  const box = document.createElement('div'), board = document.createElement('div');
  const text = document.createElement('small');
  board.className = 'board';
  text.textContent = name + ' · ' + circuit[k];
  const big = [];
  for (let i = 0; i < 12; i++) {
    const item = document.createElement('span');
    item.textContent = i;
    if (bit(circuit[k], i)) {
      item.className = 'big';
      big.push(i);
    }
    if (k && bit(circuit[k - 1], i) !== bit(circuit[k], i)) item.classList.add('flip');
    board.append(item);
  }
  board.setAttribute('role', 'img');
  board.setAttribute('aria-label', 'Large sites ' + big.join(', '));
  box.append(board, text);
  get('steps').append(box);
}

watch('restraint', (p) => {
  const frames = circuit.slice(0, 4).map((s) => support(s, p / 100));
  label('restraint', 'r', p + '%');
  get('balance').textContent = 'Six times the strain change  ' + (6 * frames[1].change).toFixed(2) +
    '   +   reaction change  ' + frames[1].reaction.toFixed(2) + '   =   1';
  get('costs').textContent = 'Energy changes in twelfths   ·   ' +
    frames.slice(1).map((s, i) => (12 * (s.energy - frames[i].energy)).toFixed(2).replace('-', '−')).join(
      '   ·   ',
    );
});

watch('cols', (p) => {
  const w = 2 ** p;
  label('cols', 'w', w);
  for (const [j, tiled] of [true, false].entries()) {
    cells(
      get('exterior').rows[j],
      [true, false].map((write) => {
        const x = quiet(w, tiled, write);
        return pct(x, x < .0001 ? 6 : 4);
      }),
    );
  }
  get('width-note').textContent = 'Shares of all starts in one sweep of ' +
    (3 * w + 6).toLocaleString('en-US') +
    ' attempts. Each address has one attempt on average. The clock counts even the stays.';
});

const bound = (k) => {
  const [a, b] = chainBound(32, 102, k);
  return (Number((a * 1000000n + b - 1n) / b) / 10000).toFixed(4) + '%';
};
get('gap').textContent =
  'In one sweep, the chances of clearing and refilling in their separate trials are at most ' +
  bound(15) + ' and ' + bound(16) + ' respectively.';

const svg = get('curves');
function draw(tag, attrs, text = '') {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  element.textContent = text;
  svg.append(element);
  return element;
}
const x = (n) => 58 + 412 * n / 68, y = (m) => 140 - 130 * m;
const alive = (v) => ratio(v.closed + v.again + v.open);
function plot(rows) {
  for (const m of [0, .5, 1]) {
    draw('line', { x1: 58, x2: 470, y1: y(m), y2: y(m) });
    draw('text', { x: 49, y: y(m) + 5, 'text-anchor': 'end' }, pct(m, 0));
  }
  for (const t of [0, 16, 32, 48, 68]) draw('text', { x: x(t), y: 163, 'text-anchor': 'middle' }, t);
  const cursor = draw('line', { class: 'cursor', y1: 10, y2: 140 });
  const dots = rows.map((series, j) => {
    const colour = j ? 'var(--rust)' : 'var(--blue)';
    draw('path', {
      d: series.map((v, n) => (n ? 'L' : 'M') + x(n) + ' ' + y(alive(v))).join(' '),
      stroke: colour,
    });
    return draw('circle', { r: 4, fill: colour });
  });
  watch('age', (n) => {
    label('age', 'time', n);
    cursor.setAttribute('x1', x(n));
    cursor.setAttribute('x2', x(n));
    rows.forEach((series, j) => {
      const v = series[n];
      dots[j].setAttribute('cx', x(n));
      dots[j].setAttribute('cy', y(alive(v)));
      cells(
        get('survival').rows[j],
        [v.closed, v.again, v.open].map((m) => pct(ratio(m))).concat(pct(alive(v))),
      );
    });
  });
}
const worker = new Worker(new URL('./fossil-worker.js', import.meta.url), { type: 'module' });
worker.onmessage = ({ data }) => {
  if (data.survival) return plot(data.survival);
  watch('deadline', (n) => {
    label('deadline', 'n', n);
    data.visits.forEach((series, j) => {
      const v = series[n], mark = v.direct + v.seated, returns = v.blank + v.erased + v.open + mark;
      cells(get('visits').rows[j], [pct(ratio(returns)), pct(ratio(mark)), pct(ratio(mark, returns))]);
    });
    get('direct').textContent = 'In the free strip, ' + pct(ratio(data.visits[0][n].direct)) +
      ' of all starts left a closed mark with exactly one change at 11 and only 8 there to help it grow.';
  });
};
worker.onerror = () => {
  get('direct').textContent = 'This browser could not run the thermal calculation.';
};

const names = (paths) => choices(paths, 21).map((j) => j < 0 ? 'no change' : j).join(' or ') || 'none';
function record(name, paths) {
  const tr = get('record').insertRow(), th = document.createElement('th');
  th.scope = 'row';
  th.textContent = name;
  tr.append(th);
  cells(tr, [paths.length, names(paths)]);
}
const held = ideal(false).at(-1).paths;
record('Ideal · free', ideal(true).at(-1).paths);
record('Ideal · held', held);
const other = held.find((p) => change(p, 21) === 9);
const status = get('status');
function missing(e) {
  console.warn(e);
  get('photographs').hidden = true;
  status.textContent =
    'Could not complete the photographic test on this device. The ideal readings are independent of WebGL.';
}
get('develop').onclick = async () => {
  get('develop').disabled = true;
  status.textContent = 'Preparing the cameras…';
  try {
    const results = [];
    for (const [id, kind] of [['moving', 'free'], ['fixed', 'held']]) {
      results.push(
        await develop(get(id), other, (n, m) => {
          status.textContent = 'Comparing ' + kind + ' lead · ' + n + ' of ' + m + ' exposures';
        }),
      );
    }
    for (const [j, kind] of ['free', 'held'].entries()) record('Camera · ' + kind, results[j].film.at(-1));
    get('photographs').hidden = false;
    const show = () => {
      try {
        const i = Number(get('when').value), plate = results[Number(get('lock').checked)];
        const paths = plate.film[i], d = plate.show(i, get('seen'), get('other'));
        label('when', 'at', seconds(i) + ' s');
        get('stage').textContent = paths.length + ' size histories · ' + names(paths) + ' at 100 s. ' +
          'Red centres on the glass differ horizontally by ' + d[0].toFixed(2) + ' stone units.';
      } catch (e) {
        missing(e);
      }
    };
    get('when').oninput = get('lock').onchange = show;
    get('develop').hidden = true;
    status.textContent =
      'Back up one exposure. Return to 172 s and watch the ruby on the right as you hold and release the lead.';
    show();
  } catch (e) {
    missing(e);
  }
};
