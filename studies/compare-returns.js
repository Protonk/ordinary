import { board } from './board.js';
import { states } from '../material.js';
import { bridges, count, ledger, rates, trace, transfer } from './returns.js';
const el = (id) => document.getElementById(id);
el('other').innerHTML = el('letter').innerHTML;
el('other').value = '11';
let t = 1;
const paths = (id) => trace([[...el(id).value].map((x) => x === '1')]);
for (let i = 0; i < 7; i++) {
  const b = document.createElement('button');
  b.textContent = i;
  b.onclick = () => {
    t = i;
    update();
  };
  el('tape').append(b);
}
function update() {
  const left = paths('letter'), right = paths('other');
  for (const [id, p] of [['left', left], ['right', right]]) {
    const s = p[t], a = states[s];
    el(id).innerHTML = board(s, p[t - 1]) + '<p>' + s + ' · B = ' + a.bragg + '<br>' +
      (a.flow ? 'Open' : 'Pinned') + ' · ' + (a.crystal ? 'ordered' : 'below threshold') + '</p>';
  }
  [...el('tape').children].forEach((b, i) => b.setAttribute('aria-pressed', i === t));
  const s = left[t], { rows, h, v, d } = ledger(s);
  el('receipt').textContent = 'Both at step ' + t + ' · rows ' + rows.join(', ') + ' · equal bonds ' +
    [h, v, d].join(', ') +
    ' · energy ' + Math.round(states[s].energy * 12) + '/12 · gate mask ' + states[s].mobile;
  el('steps').innerHTML = left.map((s, i) => {
    const a = states[s], b = states[right[i]];
    return '<tr>' +
      [
        i,
        s === right[i] ? s : s + ' / ' + right[i],
        a.large,
        Math.round(12 * a.energy),
        a.flow ? 'yes' : 'no',
        a.crystal === b.crystal ? (a.crystal ? 'yes' : 'no') : (a.crystal ? 'yes / no' : 'no / yes'),
      ].map((x) => '<td>' + x + '</td>').join('') + '</tr>';
  }).join('');
}
function tally() {
  const k = +el('laps').value;
  el('length').value = k + ' · ' + k * 6 + ' attempts';
  const ways = bridges(trace(Array(k).fill([false, false])), el('level').value);
  el('ways').textContent = ways.toLocaleString('en-US') +
    (ways === 1n ? ' history fits.' : ' histories fit.');
}
function cell() {
  const q = +el('q').value, j = Math.floor((q - 1) / 2), p = +el('pairs').value;
  const n = 2 * (p + j), ways = count(q, j, p);
  el('number').textContent = 'Width ' + q * 2 + ' · ' + j + ' initial holes dug · ' + p +
    ' extra pairs · ' + n + ' moves. ' +
    (ways.toString().length < 54
      ? ways.toLocaleString('en-US')
      : 'An integer with ' + ways.toString().length + ' digits') +
    ' possible routes. Capacity of this family in whole bits · ' + (ways.toString(2).length - 1) + '.';
}
for (const q of [2, 3, 4, 8, 16, 32, 64]) el('q').add(new Option(q, q));
el('q').value = '8';
for (const k of ['letter', 'other']) el(k).onchange = update;
el('laps').oninput = el('level').onchange = tally;
el('pairs').oninput = el('q').onchange = cell;
update();
tally();
cell();
for (const c of ['light', 'energy', 'ledger', 'resolved']) {
  const r = rates(c);
  el('rates').innerHTML += '<tr><td>' +
    ({ light: 'N', energy: 'N and E', ledger: 'Strong', resolved: 'Sites' })[c] + '</td>' +
    [r.logCount, r.entropy, r.upper].map((x) => '<td>' + x.toFixed(6) + '</td>').join('') + '</tr>';
}
const { starts, rows } = transfer('band');
el('matrix').innerHTML = '<table><thead><tr><th>From ↓ to →</th>' +
  starts.map((s) => '<th>' + s + '</th>').join('') +
  '</tr></thead><tbody>' +
  rows.map((r, i) =>
    '<tr><th>' + starts[i] + '</th>' + r.map((x) => '<td>' + x + '</td>').join('') +
    '</tr>'
  ).join('') + '</tbody></table>';
