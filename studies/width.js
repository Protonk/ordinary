import { family } from './orders.js';
import { replay } from './shuffle.js?orders';

const get = (id) => document.getElementById(id);
const decimal = (n) => n.toLocaleString('en-US');
let w, b, group, rank, first, current;

function drawRow(id, order, t) {
  const latest = t ? order[t - 1] - w : -1;
  const span = Math.min(w, 32), start = latest < 0 ? 0 : Math.floor(latest / span) * span;
  const cells = Array.from({ length: span }, (_, i) => (start + i) % 4 !== 3);
  for (let j = 0; j < t; j++) {
    const col = order[j] - w - start;
    if (col >= 0 && col < span) cells[col] = false;
  }
  const row = get(id);
  row.innerHTML = cells.map((big, i) =>
    '<i class="' + (big ? 'large' : '') + (i + start === latest ? ' latest' : '') + '"></i>'
  ).join('');
  row.setAttribute(
    'aria-label',
    'Columns ' + start + ' to ' + (start + span - 1) + ', ' +
      cells.map(Number).join(''),
  );
  get(id + '-caption').textContent = (t ? 'Column ' + latest + ' shrank' : 'Preparation') +
    (span < w ? ' · showing ' + start + '–' + (start + span - 1) : '');
}

function frame() {
  const t = +get('step').value;
  get('time').textContent = t + ' of ' + group.steps;
  drawRow('first', first.moves, t);
  drawRow('selected', current.moves, t);
  get('reading').textContent = t
    ? 'Both records · middle row, bin ' + Math.floor((current.moves[t - 1] - w) / b) +
      ' · one fewer large site · two fewer equal bonds of each kind · gates unchanged.'
    : 'Both records start with three identical rows.';
}

function visit(r) {
  const tape = group.history(r);
  const result = replay(tape, b, true);
  if (
    result.eligible !== group.steps || !result.film.every((reading, t) => reading === first.film[t]) ||
    !result.end.every((x, i) => x === first.end[i])
  ) throw Error('The histories disagree');
  current = result;
  rank = r;
  get('rank').value = String(r);
  get('error').textContent = '';
  get('back').disabled = r === 0n;
  get('next').disabled = get('last').disabled = r + 1n === group.count;
  const different = current.moves.filter((c, t) => c !== first.moves[t]).length;
  get('agreement').textContent = different === 0
    ? 'The same history is shown twice.'
    : decimal(different) + ' addresses differ. All readings and the final strip agree.';
  frame();
}

function prepare() {
  w = Number(get('width').value);
  for (const option of get('bin').options) option.disabled = Number(option.value) >= w;
  if (Number(get('bin').value) >= w) get('bin').value = 'all';
  b = Number(get('bin').value) || w;
  group = family(w, b);
  first = replay(group.history(0n), b, true);
  const bins = group.steps / group.perBin;
  get('noun').textContent = group.count === 1n ? 'compatible history' : 'compatible histories';
  get('count').textContent = group.count < 1000000000000n
    ? decimal(group.count)
    : bins === 1
    ? decimal(group.perBin) + '!'
    : '(' + decimal(group.perBin) + '!)^' + bins;
  get('bits').textContent = decimal(group.bits) + (group.bits === 1 ? ' bit' : ' bits');
  get('limit').textContent = String(group.count - 1n);
  get('step').max = String(group.steps);
  get('step').value = '1';
  visit(group.count - 1n);
}

get('choose').onsubmit = (event) => {
  event.preventDefault();
  const s = get('rank').value.trim();
  if (
    !/^(0|[1-9][0-9]*)$/.test(s) || s.length > get('limit').textContent.length || BigInt(s) >= group.count
  ) {
    get('error').textContent = 'Enter a whole number from zero through the last rank, without separators.';
    return;
  }
  visit(BigInt(s));
};
get('back').onclick = () => visit(rank - 1n);
get('next').onclick = () => visit(rank + 1n);
get('last').onclick = () => visit(group.count - 1n);
get('step').oninput = frame;
get('bin').onchange = get('width').onchange = prepare;
prepare();
