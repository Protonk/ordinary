import { bit, states } from '../material.js';
import { sunlight } from '../light.js?accounts';
import { all, compatible, first, knowledge, pair, verdict } from './histories.js';
import { board } from './board.js';
import { camera } from './meter.js?accounts';
const get = (id) => document.getElementById(id);
const labels = ['Flow first', 'Crystal first', 'Flow only', 'Crystal only', 'Together', 'Neither'];
function update() {
  const t = +get('time').value, p = pair[get('trial').selectedIndex];
  const prior = get('prior').selectedIndex ? pair : all;
  const probe = get('probe').selectedIndex;
  const args = [prior, probe === 1, probe === 2 ? 672 : 0];
  const remaining = compatible(p, t, ...args);
  get('now').textContent = t + ' / 4';
  const received = p.slice(0, Math.max(1, t));
  const record = received.map((s) => states[s].large).join(' · ');
  const extra = probe === 1
    ? (t < 3 ? 'Latch pending.' : 'Site 7 was ' + (bit(p[1], 7) ? 'large.' : 'small.'))
    : probe === 2
    ? 'Readings in site order ' + received.map((s) =>
      [5, 7, 9].map((i) => bit(s, i)).join('')
    ).join(' · ') + '.'
    : '';
  get('readout').textContent = 'Known large-site counts ' + record + '. ' + extra + ' ' + remaining.length +
    (remaining.length === 1 ? ' history fits.' : ' histories fit.');
  get('tally').innerHTML = labels.map((name) =>
    '<tr><td>' + name + '</td><td>' +
    remaining.filter((q) => verdict(q) === name).length + '</td></tr>'
  ).join('');
  get('conclude').innerHTML = ['flow', 'crystal'].map((name, i) => {
    const k = knowledge(p, name, ...args);
    const report = k !== null && k <= t ? 'Step ' + first(p, name) + ', known at ' + k : 'Open';
    return (i ? 'First crystal pattern' : 'First capacity for flow') + '<br><strong>' + report +
      '</strong>';
  }).join('<br><br>');
}
for (const el of document.querySelectorAll('select,input')) el.addEventListener('input', update);
update();
for (const p of pair) {
  const cards = p.map((s, i) => {
    const a = states[s];
    return '<div>' + board(s, p[i - 1]) + '<small>' + s + ' · ' + (6 + Math.abs(a.bragg) / 2) +
      ' / 12</small><small>' +
      (a.flow ? 'Flow' : a.crystal ? 'Crystal' : 'Neither') + '</small></div>';
  });
  get('reveals').innerHTML += '<h3>' + verdict(p) + '</h3><div class="film">' + cards.join('') + '</div>';
}
const plate = get('plate'), read = await camera(plate);
for (const [i, s] of pair[0].entries()) {
  read({ sun: sunlight(i), strain: states[s].strain });
  const card = document.createElement('div'), c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  c.getContext('2d').drawImage(plate, 0, 0);
  card.append(c);
  const caption = document.createElement('small');
  caption.textContent = 'Step ' + i;
  card.append(caption);
  get('pictures').append(card);
}
