import { board } from './board.js';
import { filter, forecast, one, p, q } from './reading.js';

const el = (id) => document.getElementById(id);
function decay() {
  const c = Number(el('target').value);
  el('target-value').value = c.toFixed(2);
  const x = (Math.sqrt(9 - 8 / c) - 1) / 2;
  const amplitude = x / (2 * (x + 2));
  const point = (t) => {
    const u = Math.exp(-t);
    return [40 + 80 * t, 20 + 2500 * amplitude * u * (1 - u)];
  };
  el('curve').setAttribute(
    'd',
    'M' + Array.from({ length: 201 }, (_, i) => point(i / 40).join(' ')).join(' L'),
  );
  const [cx, cy] = point(Math.LN2);
  el('minimum').setAttribute('cx', cx);
  el('minimum').setAttribute('cy', cy);
  el('curve-report').textContent = 'Predicted difference from the control. Minimum −' +
    (amplitude / 4).toFixed(5) + ' at 0.693 slow relaxation times.';
}
el('target').addEventListener('input', decay);
decay();

el('board-p').innerHTML = board(p);
el('board-q').innerHTML = board(q);
let word = '01';
const extra = el('extra');
const known = el('known');

function audit() {
  let counts = [p, q].map((s) => new Map([[s, 1n]]));
  const table = el('audit');
  table.replaceChildren();
  for (const reading of one) {
    const row = table.insertRow();
    row.insertCell().textContent = reading;
    counts = counts.map((paths) => filter([reading], extra.checked, paths));
    for (const paths of counts) {
      row.insertCell().textContent = Array.from(paths, ([s, n]) => n === 1n ? s : n + '×' + s).join(', ');
    }
  }
}

function show(next) {
  word = next;
  const { a, b, numerator, denominator } = forecast(word, extra.checked, known.checked);
  el('digits').textContent = word || 'Initial reading only';
  el('odds').textContent = 'After ' + 8 * word.length + ' flips, ' + a + ' at p and ' + b + ' at q.';
  el('chance').textContent = (Number(numerator) / Number(denominator)).toFixed(10);
  el('exact').textContent = numerator + ' / ' + denominator;
  for (const id of ['change', 'clear', 'undo']) el(id).disabled = !word;
  for (const id of ['append-0', 'append-1']) el(id).disabled = word.length >= 48;
}

known.addEventListener('change', () => show(word));
extra.addEventListener('change', () => {
  show(word);
  audit();
});
el('append-0').addEventListener('click', () => show(word + '0'));
el('append-1').addEventListener('click', () => show(word + '1'));
el('undo').addEventListener('click', () => show(word.slice(0, -1)));
el('clear').addEventListener('click', () => show(''));
el('change').addEventListener('click', () => show((word[0] === '1' ? '0' : '1') + word.slice(1)));
show(word);
audit();
