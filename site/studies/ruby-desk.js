import { states } from '../material.js?accounts';
import { joint } from '../sill.js';
import {
  census,
  decode,
  heatBounds,
  outsideSmall,
  overlaps,
  quietPhases,
  reading,
  starts,
} from './ruby.js';
import { plate } from './ruby-plate.js';

const get = (id) => document.getElementById(id);
const ruby = get('bend');
const steps = [...document.querySelectorAll('#holds input')];
const before = get('before'), after = get('after');
const fmt = (n) => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(2);

function answer(possible) {
  if (!possible.length) return 'Inconsistent';
  const empty = possible.filter(outsideSmall);
  if (!empty.length) return 'No';
  if (empty.length === possible.length) return 'Yes';
  return 'Open';
}

function summary(candidates) {
  const ns = new Set(), hs = new Set();
  for (const s of candidates) {
    ns.add(states[s].large);
    hs.add(states[s].contacts);
  }
  return [ns.size === 1 ? [...ns][0] : '?', hs.size === 1 ? [...hs][0] : '?'];
}

function compare({ shots, different }, ref, earlier) {
  get('comparison').textContent = different +
    ' differing pixels across seven pairs of 640 × 400 photographs.';
  const frames = shots.map(({ image }, i) => {
    const panel = document.createElement('figure'), picture = document.createElement('canvas');
    picture.width = image.width;
    picture.height = image.height;
    picture.getContext('2d').putImageData(image, 0, 0);
    const label = document.createElement('figcaption');
    label.textContent = (540 + 8 * i) + ' s';
    panel.append(picture, label);
    get('passage').append(panel);
    return panel;
  });
  const score = (arrangements) =>
    [...new Set(arrangements.map((s) => Math.abs(states[s].bragg)))].sort((a, b) => a - b).join(', ') ||
    '—';
  const buttons = get('keep').querySelectorAll('button');
  const calibration = get('earlier');
  const fits = [false, true].map((ruby) => reading(ref, earlier, 20, ruby).length > 0);
  get('reference').textContent = 'At 68 s the window reads ' + fmt(earlier.u - joint) +
    ' from the joint. The fixed ruby at five large sites predicts ' + fmt(ref(20, 5).u - joint) + '.';
  function keep(mode) {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.keep === mode));
    const near = mode === 'near';
    const erased = (i) => near ? i !== 2 && i !== 3 : mode === 'ends' && i > 0 && i < 6;
    frames.forEach((panel, i) => panel.toggleAttribute('data-erased', erased(i)));
    const possible = new Set(), instruments = [];
    for (const [row, responsive] of [false, true].entries()) {
      const readings = near
        ? decode(ref, shots.slice(2, 4), responsive, quietPhases.slice(2, 4))
        : decode(ref, shots, responsive, quietPhases).map((r, i) => erased(i) ? null : r);
      const first = starts(readings);
      // A flip never changes its own gate, so support is symmetric.
      const last = starts([...readings].reverse());
      const cells = get('quiet-answers').rows[row].cells;
      cells[1].textContent = first.length;
      cells[2].textContent = last.length;
      cells[3].textContent = score(first);
      cells[4].textContent = score(last);
      if (first.length && (!calibration.checked || fits[row])) {
        instruments.push(responsive ? 'responsive' : 'fixed');
        for (const s of first) possible.add(s);
      }
    }
    get('combined').textContent = (instruments.join(' or ') || 'neither') + ' · ' + possible.size +
      ' possible starts';
    calibration.onchange = () => keep(mode);
  }
  for (const b of buttons) b.onclick = () => keep(b.dataset.keep);
  keep('seven');
}

async function run() {
  const { record, ref, quiet } = await plate(get('plate'));
  const responsive = record(true);
  const fixed = record(false);
  compare(quiet(), ref, responsive[0].shots.at(-1));
  const outcomes = census().map((row) => ({ ...row, u: ref(20, 5, row.h).u }));
  for (const { h, old, edges, u } of outcomes) {
    const row = get('outcomes').insertRow();
    const compatible = outcomes.filter((other) => overlaps(other.u, u));
    const seen = compatible.flatMap((other) => [...other.old]);
    for (const text of [h, edges, old.size, answer([...old]), fmt(u - joint), answer(seen)]) {
      row.insertCell().textContent = text;
    }
  }
  const panels = document.querySelectorAll('.visit');
  function update() {
    const later = after.getAttribute('aria-pressed') === 'true';
    const rows = ruby.checked ? responsive : fixed;
    rows.forEach(({ start, shots, readings }, i) => {
      const panel = panels[i];
      const k = later ? 6 : 0, { u, image } = shots[k];
      panel.querySelector('canvas').getContext('2d').putImageData(image, 0, 0);
      panel.querySelector('figcaption').textContent = (start + k * 8) + ' s · red relative to joint ' +
        fmt(u - joint);
      const admitted = readings.map((r, j) => {
        if (!j || j === 6) return r;
        return steps[j - 1].checked ? r : null;
      });
      const initial = starts(admitted);
      const trace = admitted.map((r) => r === null ? '·' : summary(r)[0]).join(' ');
      const contacts = [readings[0], readings.at(-1)].map((r) => summary(r)[1]).join(' → ');
      const cells = get('answers').rows[i].cells;
      cells[1].textContent = trace;
      cells[2].textContent = contacts;
      cells[3].textContent = initial.length;
      cells[4].textContent = answer(initial);
      const [lo, hi] = initial.length ? heatBounds(readings[0], readings.at(-1)) : [0, 0];
      cells[5].textContent = lo > 0 ? 'In' : hi < 0 ? 'Out' : '—';
    });
    const same = rows[0].shots[later ? 6 : 0].image.data.every((v, k) =>
      v === rows[1].shots[later ? 6 : 0].image.data[k]
    );
    get('match').textContent = same ? 'Identical crops.' : 'Different crops.';
  }

  for (const button of [before, after]) {
    button.onclick = () => {
      before.setAttribute('aria-pressed', String(button === before));
      after.setAttribute('aria-pressed', String(button === after));
      update();
    };
  }
  for (const input of [ruby, ...steps]) input.onchange = update;
  for (const key of ['none', 'all']) {
    get(key).onclick = () => {
      for (const input of steps) input.checked = key === 'all';
      update();
    };
  }
  update();
  get('status').hidden = true;
  for (const el of document.querySelectorAll('button, input')) el.disabled = false;
}

run().catch((error) => {
  get('status').textContent = 'Could not check the photographs. ' + error.message;
});
