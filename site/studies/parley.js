// An independent check of the final cut in parley/examples/futures.lisp.
// Four histories and three questions are small enough to try every contract.
import { states } from '../material.js';
import { astra } from './returns.js';

export const paths = astra.flatMap((a) => astra.map((b) => [...a.slice(0, 5), ...b.slice(5)]));
export const names = ['AA', 'AB', 'BA', 'BB'];
export const questions = ['At 1', 'At 5', 'Ever'];
const answers = paths.map((p) => {
  const visits = p.map((s) => states[s].crystal);
  return [visits[1], visits[5], visits.some(Boolean)];
});

function members(n, mask) {
  return Array.from({ length: n }, (_, i) => i).filter((i) => mask & (1 << i));
}

// The writer sees the old path. The reader has a table of replies indexed
// only by a transmitted word and a question. A refused request yields no bit.
export function contract(rows, cols) {
  if (
    !Number.isInteger(rows) || rows < 1 || rows >= 16 || !Number.isInteger(cols) || cols < 1 || cols >= 8
  ) {
    throw new RangeError('Choose a nonempty set of pasts and questions');
  }
  const book = [], labels = new Map();
  const demands = members(3, cols);
  for (const i of members(4, rows)) {
    const word = demands.map((q) => answers[i][q]);
    let k = book.findIndex((w) => w.every((v, j) => v === word[j]));
    if (k < 0) k = book.push(word) - 1;
    labels.set(i, k);
  }
  return {
    rows,
    cols,
    size: labels.size,
    words: book.length,
    bits: Math.ceil(Math.log2(book.length)),
    label: (i) => labels.get(i),
    read: (code, q) => Number.isInteger(code) ? book[code]?.[demands.indexOf(q)] : undefined,
  };
}

export function offers(budget = 1) {
  if (!Number.isSafeInteger(budget) || budget < 0) throw new RangeError('Expected a bit budget');
  const possible = [];
  for (let rows = 1; rows < 16; rows++) {
    for (let cols = 1; cols < 8; cols++) {
      const x = contract(rows, cols);
      if (x.bits <= budget) possible.push(x);
    }
  }
  const winners = new Map();
  for (const x of possible) {
    const dominated = possible.some((y) =>
      (y.cols & x.cols) === x.cols && y.size >= x.size &&
      (y.cols !== x.cols || y.size > x.size)
    );
    if (!dominated && !winners.has(x.cols)) winners.set(x.cols, x);
  }
  return [...winners.values()].sort((a, b) => b.size - a.size || a.cols - b.cols);
}

if (typeof document === 'undefined' && import.meta.main) {
  console.log(JSON.stringify(offers().map(({ size, cols }) => [size, cols])));
}

function mount() {
  const get = (id) => document.getElementById(id);
  const plural = (n, label) => n + ' ' + label + (n === 1 ? '' : 's');
  const yn = (v) => v ? 'Yes' : 'No';
  const all = offers();
  let rows = 15, cols = 7;
  get('routes').innerHTML = paths.map((path, i) => {
    const times = path.flatMap((s, t) => states[s].crystal ? [t] : []);
    const tape = path.map((s) => '<i class="' + (states[s].crystal ? 'lit' : '') + '"></i>').join('');
    return `<tr><th scope="row"><button id="row${i}">${names[i]}</button></th>
      <td><span class="tape" role="img" aria-label="Ordered at ${
      times.join(', ') || 'no attempts'
    }">${tape}</span></td>
      ${answers[i].map((v) => '<td>' + yn(v) + '</td>').join('')}<td class="code"></td></tr>`;
  }).join('');

  function set(t, value) {
    t.setAttribute('aria-pressed', String(value));
  }

  function render() {
    const x = contract(rows, cols);
    questions.forEach((_, q) => {
      const active = !!(cols & (1 << q));
      set(get('q' + q), active);
      get('q' + q).disabled = cols === (1 << q);
    });
    paths.forEach((_, i) => {
      const button = get('row' + i), tr = button.closest('tr'), tag = x.label(i);
      set(button, tag !== undefined);
      button.disabled = rows === (1 << i);
      for (const [j, cell] of Array.from(tr.cells).entries()) {
        cell.classList.toggle(
          'omit',
          j > 0 && (tag === undefined || (j >= 2 && j < 5 && !(cols & (1 << (j - 2))))),
        );
      }
      tr.querySelector('.code').textContent = tag === undefined
        ? '—'
        : x.bits === 0
        ? '∅'
        : tag.toString(2).padStart(x.bits, '0');
    });
    get('price').textContent = x.words + (x.words === 1 ? ' distinct reply' : ' distinct replies') +
      ' · ' + plural(x.bits, 'bit');
    get('outcome').textContent = x.bits > 1
      ? 'One bit falls short.'
      : x.bits === 1
      ? 'One bit suffices.'
      : 'No mark is needed.';
    get('trade').querySelectorAll('button').forEach((button, i) => {
      set(button, cols === all[i].cols && rows === all[i].rows);
    });
    const used = [...new Set(members(4, rows).map(x.label))];
    const labels = used.map((tag) => {
      const word = x.bits ? tag.toString(2).padStart(x.bits, '0') : '∅';
      const reply = members(3, cols).map((q) => yn(x.read(tag, q))).join(' · ');
      return '<li><code>' + word + '</code> ' + reply + '</li>';
    });
    get('book').innerHTML = labels.join('');
    get('future').textContent = members(3, cols).map((q) => questions[q]).join(' · ');
  }

  questions.forEach((_, q) =>
    get('q' + q).onclick = () => {
      cols ^= 1 << q;
      render();
    }
  );
  paths.forEach((_, i) =>
    get('row' + i).onclick = () => {
      rows ^= 1 << i;
      render();
    }
  );
  for (const x of all) {
    const b = document.createElement('button');
    b.textContent = x.size + ' pasts · ' + members(3, x.cols).map((q) => questions[q]).join(' + ');
    b.onclick = () => {
      rows = x.rows;
      cols = x.cols;
      render();
    };
    get('trade').append(b);
  }
  get('restore').onclick = () => {
    rows = 15;
    cols = 7;
    render();
  };
  render();
}

if (typeof document !== 'undefined') mount();
