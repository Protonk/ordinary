import {
  chain,
  checkCertificate,
  distribution,
  fromCertificate,
  makeCertificate,
  names,
  original,
  scale,
  small,
  totals,
  unit,
} from './clock.js';
const el = (id) => document.getElementById(id);
const minute = (x) => (Number(x) / Number(unit)).toFixed(9);
const row = (...items) => '<tr>' + items.map((x) => '<td>' + x + '</td>').join('') + '</tr>';
const decimal = (x) => x === scale ? '1' : '0.' + x.toString().padStart(15, '0');

function run() {
  const graph = chain(), finalGraph = chain(false), n = +el('n').value;
  const started = performance.now();
  const a = distribution(graph, n), b = distribution(finalGraph, n);
  const time = Math.round(performance.now() - started);
  const values = totals(graph, a.v);
  el('probs').innerHTML = names.map((s, i) => row(s, minute(values[i]))).join('');
  el('orbit').innerHTML = finalGraph.nodes.map(({ s }, i) => row(s, minute(b.v[i]))).join('');
  el('cdf').textContent = 'By this time the chance of ever opening is ' +
    minute(values[1] + values[3] + values[4] + values[5]) +
    '. For order it is ' + minute(values[2] + values[3] + values[4] + values[5]) + '.';
  el('work').textContent = 'Each calculation used ' + a.squares + ' matrix squarings and ' + a.steps +
    ' vector steps. Combined time here about ' + time + ' ms. Missing probability in units of 2⁻¹⁰⁰ was ' +
    a.loss + ' for the event table and ' + b.loss + ' for final orbits.';
}

async function check(build = false) {
  const size = el('size').value, spec = size === '8' ? small : original;
  const n = BigInt(el('delay').value);
  el('intervals').innerHTML = '';
  el('checks').textContent = 'Checking the ' + size + '-site strip…';
  const controls = ['verify', 'rebuild', 'damage', 'size', 'delay'].map(el);
  for (const control of controls) control.disabled = true;
  try {
    const saved = build ? null : await (await fetch('order-' + size + '.json')).json();
    const start = performance.now();
    const cert = build ? makeCertificate(chain(true, spec)) : saved;
    const middle = performance.now();
    if (el('damage').checked) cert[0][0] = 0;
    const verified = checkCertificate(cert, spec);
    const end = performance.now();
    const { exponent, bounds } = fromCertificate(verified, n);
    el('checks').textContent = 'Passed · ' + cert.length + ' rows · ' +
      verified.edges.toLocaleString('en-US') +
      ' transition entries · H = ' + verified.H + '. ' +
      (build
        ? 'Making it took about ' + (middle - start).toFixed(1) + ' ms. '
        : 'Using the saved table. ') +
      'Checking took about ' + (end - middle).toFixed(1) +
      ' ms. Unfinished probability at most 2⁻ᵏ with k = ' + exponent.toLocaleString('en-US') + '.';
    el('intervals').innerHTML = bounds.map(([a, b], i) =>
      row(names[i + 3], decimal(a) + ' to ' + decimal(b))
    ).join('');
  } catch (e) {
    el('checks').textContent = 'No answer certified. ' + e.message + '.';
    el('intervals').innerHTML = '';
  } finally {
    for (const control of controls) control.disabled = false;
  }
}
el('n').onchange = run;
el('verify').onclick = () => check();
el('rebuild').onclick = () => check(true);
for (const key of ['size', 'delay', 'damage']) el(key).onchange = () => check();
run();
check();
