import { sample, shuffle } from './shuffle.js';
const get = (id) => document.getElementById(id);
let seed = 127;
function run() {
  const w = +get('width').value, b = Number(get('bin').value) || w;
  const trial = sample(w, 3, seed);
  const { a, other, bits, first, checked } = shuffle(trial, b, get('mask').checked);
  const changed = a.moves.filter((v, t) => v !== other.moves[t]).length;
  get('stats').innerHTML = [
    ['Seed', seed],
    ['Attempts', trial.codes.length],
    ['Reversals', a.moves.filter((i) => i >= 0 && i < 3 * w).length],
    ['Eligible', a.eligible],
    ['Different moves on replay', changed],
    ['Log₂ of distinct paths found', bits.toFixed(2)],
  ].map(([key, x]) => '<tr><th>' + key + '</th><td>' + x + '</td></tr>').join('');
  get('sites').textContent = first?.length > 1
    ? 'The largest group exchanges ' + first.length + ' sites. Its first address changes from ' +
      a.moves[first[0]] +
      ' to ' + other.moves[first[0]] + ' at attempt ' + (first[0] + 1) + '.'
    : 'No exchangeable pair found in this block.';
  get('agreement').textContent = checked
    ? 'Every instrument reading and every final site agrees.'
    : 'A mismatch was found.';
}
get('again').onclick = () => {
  seed++;
  run();
};
for (const k of ['width', 'mask', 'bin']) get(k).onchange = run;
run();
