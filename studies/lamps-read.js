import { bit, kernel, states } from '../material.js';
import { start } from './lamps.js';

const byId = (name) => document.getElementById(name);
const form = byId('calculate'), result = byId('result');
const off = (value, sentinel) => value === sentinel ? 'Off' : String(value);

form.onsubmit = (event) => {
  event.preventDefault();
  const worker = new Worker(new URL('./lamps-worker.js', import.meta.url), { type: 'module' });
  for (const element of form.elements) element.disabled = true;
  result.textContent = 'Adding the weights of the returns…';
  function done(message) {
    worker.terminate();
    result.textContent = message;
    for (const element of form.elements) element.disabled = false;
  }
  worker.onerror = () => done('Couldn’t run the calculation. The paper has a table of results.');
  worker.onmessage = ({ data: { r, gap, mean, logMass } }) => {
    byId('runs').hidden = false;
    const row = byId('log').insertRow(0);
    for (const text of [off(r, 6), off(gap, 0), mean.toFixed(2), logMass.toFixed(2)]) {
      row.insertCell().textContent = text;
    }
    row.style.setProperty('--fill', `${100 * mean / 2048}%`);
    done(
      `${mean.toFixed(2)} reversals on average. The return and all your reports have log₁₀ mass ${
        logMass.toFixed(2)
      }.`,
    );
  };
  worker.postMessage([+byId('radius').value, +byId('spacing').value]);
};

// Each change of population requires a reversal. Recover all the rivals
// directly from the material. No word, meeting point or address is prescribed.
const reports = [[7, 1, 13], [8, 0, 12], [7, -1, 11], [8, 0, 12]];
let histories = [{ board: start, word: [], opened: false }];
for (const [n, s, h] of reports) {
  histories = histories.flatMap(({ board, word, opened, flag }) =>
    kernel[board].flips.flatMap(({ code, to }) => {
      const state = states[to];
      if (state.large !== n || state.bragg !== 2 * s || state.contacts !== h) return [];
      return [{
        board: to,
        word: [...word, code],
        opened: opened || state.flow,
        flag: word.length === 2 ? Math.floor(state.energy12 / 6) % 2 : flag,
      }];
    })
  );
}
const pairs = [0, 1].map((b) =>
  histories.filter((h) => h.flag === b).sort((a, b) => Number(a.opened) - Number(b.opened))
);
const timing = byId('timing'),
  pick = byId('pick'),
  rivals = byId('rivals'),
  trial = byId('trial'),
  after = byId('after');
const size = (board, i) => bit(board, i) ? 'large' : 'small';
const invitation = trial.textContent;

for (const { flag, word, opened } of pairs.flat()) {
  const row = byId('words').insertRow();
  for (const value of [flag, word.join(', '), opened ? 'Yes' : 'No']) row.insertCell().textContent = value;
}

function show(h, held) {
  const figure = document.createElement('div');
  const strip = document.createElement('div');
  strip.className = 'strip';
  for (let i = 0; i < 12; i++) {
    const cell = document.createElement('span');
    cell.className = size(h.board, i) + (i === held ? ' chosen' : '');
    cell.textContent = i;
    cell.setAttribute('aria-label', `Site ${i}, ${size(h.board, i)}`);
    strip.append(cell);
  }
  figure.append(h.opened ? 'A row opened' : 'No row opened', strip, `Moves ${h.word.join(', ')}`);
  rivals.append(figure);
}

function select(i) {
  for (const b of pick.children) b.setAttribute('aria-pressed', String(+b.value === i));
  rivals.replaceChildren();
  after.textContent = '';
  trial.textContent = invitation;
  if (i === null) return;
  const missed = ([a, b]) => bit(a.board, i) === bit(b.board, i);
  const pair = timing.value === 'late' ? pairs.find(missed) : pairs[+timing.value];
  const [no, yes] = pair;
  const intro = `Bit ${no.flag}. Site ${i} is ${size(no.board, i)}`;
  for (const rival of pair) show(rival, i);
  if (!missed(pair)) {
    trial.textContent = `${intro} for no and ${size(yes.board, i)} for yes. You can tell at four.`;
    after.textContent =
      'The circles filled in blue are large. The red ring marks your site. You already have the answer before release.';
    return;
  }
  trial.textContent = `${intro} in both. I can make all twelve sizes agree at five.`;
  const undo = ({ board, word }) => kernel[board].flips.find((e) => e.code === word.at(-1) && e.code !== i);
  const a = undo(no), b = undo(yes);
  if (a.to !== b.to) throw Error('Missing return');
  after.textContent =
    `Large sites are blue. Hold ${i}, ringed in red. Reverse ${a.code} on the left and ${b.code} on the right. Both reach board ${a.to}. Even a complete inspection now comes too late.`;
}

for (let i = 0; i < 12; i++) {
  const b = document.createElement('button');
  b.textContent = i;
  b.value = i;
  b.onclick = () => select(i);
  pick.append(b);
}
timing.onchange = () => select(null);
select(null);
