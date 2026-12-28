import { offer, specimen, states } from '../material.js';
import { initial, seed } from '../light.js';
import { pair } from './histories.js';
import { board } from './board.js';

const get = (id) => document.getElementById(id);
const record = get('record'), step = get('step');
const draw = specimen(initial, seed);
const trace = Array.from({ length: 160 }, draw);
const paths = [[initial, ...trace.map((m) => m.s)], [122, 250, 122], [122, 250, 242, 114], ...pair, [
  122,
  250,
  762,
  2810,
]];
const name = (k) => k < 12 ? 'Flip ' + k : 'Row ' + ((k - 12) >> 1) + (k % 2 ? ' −' : ' +');
const decimal = (x) => x.toFixed(3);
function update() {
  const index = record.selectedIndex;
  const p = paths[index];
  step.max = p.length - 1;
  const t = +step.value, s = p[t], a = states[s];
  get('t').textContent = t;
  get('back').disabled = t === 0;
  get('next').disabled = t === p.length - 1;
  get('state').innerHTML = board(s, p[t - 1]);
  const m = index === 0 && t ? trace[t - 1] : null;
  let note = 'Prepared at 122';
  if (m) {
    note = name(m.code) + (m.accepted ? ' accepted' : m.acceptance ? ' rejected' : ' blocked') +
      ' · draw ' + decimal(m.u) + ' · chance ' + decimal(m.acceptance) + ' · slip counts ' +
      m.shear.join(', ');
  } else if (t) note = name(Math.log2(p[t - 1] ^ s)) + ' accepted';
  get('observation').innerHTML = '<strong>State ' + s + '</strong> · ' + a.large + ' large · strain ' +
    decimal(a.strain) +
    '<br>Energy ' + decimal(a.energy) + ' · spring share ' + decimal(a.elastic) +
    '<br>Flow ' + (a.flow ? 'possible' : 'blocked') + ' · ' + (a.crystal ? 'ordered' : 'below threshold') +
    ' (B = ' + a.bragg + ')<small>' + note + '</small>';
  get('moves').innerHTML = Array.from({ length: 18 }, (_, i) => {
    const next = offer(s, i);
    return '<tr><td>' + name(i) + '</td><td>' + (next.acceptance ? next.to : 'Closed') + '</td><td>' +
      (next.acceptance ? decimal(next.cost) : '—') + '</td><td>' + decimal(next.acceptance) + '</td></tr>';
  }).join('');
}
record.onchange = () => {
  step.value = 0;
  update();
};
step.oninput = update;
get('back').onclick = () => {
  step.stepDown();
  update();
};
get('next').onclick = () => {
  step.stepUp();
  update();
};
update();
