import { opening } from '../opening.js';
import { kernel, probability } from '../material.js?accounts';
import { current, distribution, meanSquare } from '../current.js';
import { board } from './board.js';

const get = (id) => document.getElementById(id);
const rank = get('rank'), finish = get('finish');
const fmt = (x) => String(x).replace('-', '−');
const pct = (x) => (x * 100).toFixed(x < .001 ? 4 : 2) + '%';
const law = current(), visits = [];
let words = [{ steps: [], x: 0, mass: 1 }];
for (let t = 1; t <= 134; t++) {
  const s = opening[t - 1], next = opening[t];
  law.add(s, next);
  const branches = kernel[s].edges.filter((e) => e.to === next);
  if (branches.length < 2) continue;
  visits.push(t);
  const cell = document.createElement('div');
  cell.innerHTML = '<span class="label">' + t + '</span>' + board(s) + '<small>' + s +
    '</small><output></output>';
  get('visits').append(cell);
  words = words.flatMap((w) =>
    branches.map((e) => ({
      steps: [...w.steps, e.slip],
      x: w.x + e.slip,
      mass: w.mass * probability(e.weight) / probability(kernel[s].self),
    }))
  );
}

const dist = distribution(law.factors(), 0);
// The coefficients are exact. Use positive path products for the displayed
// percentages to avoid cancellation in polynomial evaluation.
const rows = [...dist].sort(([x], [y]) => x - y).map(([x, { count }]) => {
  const matching = words.filter((w) => w.x === x);
  if (BigInt(matching.length) !== count) throw Error('Two counts disagree');
  return { x, count, mass: matching.reduce((a, w) => a + w.mass, 0) };
});
const most = Math.max(...rows.map((r) => r.mass));
for (const { x, count, mass } of rows) {
  finish.add(new Option(fmt(x), String(x)));
  const tr = get('dist').tBodies[0].insertRow();
  tr.innerHTML = '<td><button>' + fmt(x) + '</button></td><td>' + count + '</td><td>' + pct(mass) +
    '</td><td><span style="width:' + 100 * mass / most + '%"></span></td>';
  tr.querySelector('button').onclick = () => {
    finish.value = String(x);
    choose();
    get('visits').scrollIntoView({ block: 'start' });
  };
}
const square = meanSquare(law.factors(), 0);
get('summary').textContent = 'Mean squared displacement over all ' + words.length +
  ' histories, with thermal weights, is ' + square.toFixed(10) + ' repeats squared.';

let pool;
function show() {
  const w = pool[+rank.value - 1];
  get('number').textContent = rank.value + ' of ' + pool.length;
  get('back').disabled = rank.value === '1';
  get('next').disabled = rank.value === rank.max;
  let y = 0, path = 'M 0 81', dots = '';
  [...get('visits').children].forEach((cell, i) => {
    const d = w.steps[i], out = cell.querySelector('output');
    out.textContent = d === 0 ? '·' : d > 0 ? '→' : '←';
    out.className = d ? 'active' : '';
    out.setAttribute('aria-label', d === 0 ? 'Hold' : d > 0 ? 'Positive slip' : 'Negative slip');
    y += d;
    const x = 50 + 100 * i, h = 81 - 14 * y;
    path += ' H ' + (x - 22) + ' L ' + x + ' ' + h;
    dots += '<circle cx="' + x + '" cy="' + h + '" r="4" fill="var(--rust)"/>';
  });
  get('trace').innerHTML = '<path stroke="var(--rule)" stroke-dasharray="3 4" d="M0 81 H500"/>' +
    '<path stroke="var(--blue)" stroke-width="2.5" d="' + path + ' H462"/>' + dots +
    '<text x="469" y="' + (85 - 14 * w.x) + '">' + fmt(w.x) + '</text>';
  const i = w.steps.findIndex((d) => d);
  get('outcome').textContent = (i < 0 ? 'No slips.' : 'First slip at attempt ' + visits[i] + '.') +
    ' Final position ' + fmt(w.x) + '. This history carries ' + pct(w.mass) +
    ' of the total thermal weight.';
  [...get('dist').tBodies[0].rows].forEach((tr, i) => tr.classList.toggle('picked', rows[i].x === w.x));
}
function choose() {
  pool = words.filter((w) => finish.value === 'all' || w.x === +finish.value);
  rank.max = String(pool.length);
  rank.value = '1';
  show();
}
finish.onchange = choose;
rank.oninput = show;
get('back').onclick = () => {
  rank.stepDown();
  show();
};
get('next').onclick = () => {
  rank.stepUp();
  show();
};
function select(word) {
  finish.value = '-2';
  choose();
  rank.value = String(1 + pool.findIndex((w) => w.steps.join(',') === word));
  show();
  get('visits').scrollIntoView({ block: 'start' });
}
get('old').onclick = () => select('-1,0,0,-1,0');
get('later').onclick = () => select('0,-1,0,-1,0');
choose();
rank.value = String(1 + pool.findIndex((w) => w.steps.every((d) => !d)));
show();
