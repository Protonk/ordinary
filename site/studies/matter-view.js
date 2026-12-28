import { episodes } from './matter-episodes.js';
import { assay, distinguish, equilibrium, growth, loss } from './matter.js';
const get = (id) => document.getElementById(id);
const value = (id) => +get(id).value;
const pct = (x) => {
  if (x < .00005) return 'under 0.005%';
  if (x > .99995) return 'over 99.995%';
  return (100 * x).toFixed(2) + '%';
};
const number = (x) => {
  if (x >= .99995) return x.toFixed(6);
  return x < .001 ? x.toExponential(2).replace('e-', 'e−') : x.toFixed(4);
};
function connect(ids, fn) {
  ids.forEach((id) => get(id).addEventListener('input', fn));
  fn();
}
const text = (x, y, v, a = 'middle') =>
  '<text x="' + x + '" y="' + y + '" text-anchor="' + a + '">' + v + '</text>';
const line = (a, b, c, d) => '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '"/>';
const axes = (top) =>
  line(62, 15, 62, 180) + line(62, 180, 606, 180) + text(53, 23, top, 'end') + text(53, 185, 0, 'end');

connect(['load', 'stiff', 'duration'], () => {
  const load = get('load').value, k = value('stiff'), duration = value('duration');
  const runs = [0, k].map((k) => assay({ duration, load, k }));
  const max = runs[0][duration].mean;
  const series = runs.map((row, j) => {
    const points = row.map(({ mean }, t) =>
      (62 + 272 * t / duration).toFixed(2) + ',' + (180 - 161 * mean / max).toFixed(2)
    );
    return '<polyline class="' + (j ? 'rust' : 'blue') + '" points="' + points.join(' ') + '"/>';
  });
  get('travel').innerHTML = axes(max.toFixed(2)) + line(334, 12, 334, 180) + text(62, 208, 0) +
    text(334, 208, 'Release · ' + duration) + text(606, 208, duration * 2, 'end') + series.join('');
  get('runs').innerHTML = runs.map((row, j) =>
    '<tr><td>' + (j ? 'Tethered' : 'Free') + '</td><td>' +
    row[duration].mean.toFixed(4) + '</td><td>' + row.at(-1).mean.toFixed(4) + '</td><td>' +
    row.at(-1).crossings.toFixed(2) + '</td></tr>'
  ).join('');
  get('force').textContent = load === 'spring'
    ? 'Just before release, mean force on the free row has fallen from 1 to ' + (1 - max).toPrecision(3) +
      '. On the tethered row it is ' + (1 - runs[1][duration].mean).toPrecision(3) + '.'
    : 'Both feel the same unit pull. After release the free row keeps its mean displacement.';
});

connect(['ratio', 'attempts', 'bin', 'pull'], () => {
  const r = distinguish(value('attempts'), value('ratio'), value('bin'), value('pull'));
  const substantial = (v) => Math.max(v.free, v.spring) > 1e-6;
  const bars = r.histogram.slice(
    r.histogram.findIndex(substantial),
    1 + r.histogram.findLastIndex(substantial),
  );
  const top = Math.max(...bars.flatMap((v) => [v.free, v.spring]));
  const dx = 538 / bars.length;
  const labels = new Set([0, Math.floor(bars.length / 2), bars.length - 1]);
  let svg = axes(top.toFixed(2));
  bars.forEach(({ mark, free, spring }, i) => {
    const x = 65 + dx * (i + .5);
    for (const [j, v] of [free, spring].entries()) {
      const h = v / top * 161;
      svg += '<rect class="' + (j ? 'rust' : 'blue') + '" x="' + (j ? x : x - dx * .46) + '" width="' +
        dx * .46 + '" y="' + (180 - h) + '" height="' + h + '"/>';
    }
    if (labels.has(i)) {
      const anchor = x > 584 ? 'end' : 'middle';
      svg += text(x, 208, mark, anchor);
    }
  });
  get('chance').innerHTML = svg;
  get('errors').innerHTML = 'The best guess misses <strong>' + pct(r.coarse) +
    '</strong> of trials with the selected resolution. Exact final travel gives ' + pct(r.exact) +
    '. The lower bound on error for a full path is ' + pct(r.floor) + '.';
});

const stages = growth(16, 3);
connect(['flips'], () => {
  const step = value('flips'), { s, changed, B, A, excess } = stages[step];
  get('stage').textContent = step + ' / 48 flips';
  get('wall').innerHTML = s.map((v, i) =>
    '<span class="' + (v > 0 ? 'large ' : '') + (changed === i ? 'changed' : '') + '"></span>'
  ).join('');
  get('phase').textContent = 'Signed match ' + B + ' of 48. ' + A + ' bad bonds. Excess energy ' +
    excess.toFixed(3) + '.';
});

connect(['bath', 'further'], () => {
  get('spells').innerHTML = [10, 11, 12].map((matches) => {
    const { mean, curve } = episodes(value('bath'), matches, value('further'));
    const { entry, snapshot } = curve.at(-1);
    return '<tr><td>' + matches + '</td><td>' + pct(entry) + '</td><td>' + pct(snapshot) +
      '</td><td>' + mean.toLocaleString('en-US', { maximumFractionDigits: 2 }) + '</td></tr>';
  }).join('');
});

connect(['temp', 'height'], () => {
  const T = value('temp'), H = value('height');
  const widths = [4, 8, 16, 32, 64, 96];
  get('stripStats').innerHTML = widths.map((w) => {
    const a = equilibrium(w, H, T);
    return '<tr><td>' + w + '</td><td>' + number(a.local) + '</td><td>' + number(a.intensity) +
      '</td><td>' + number(a.open) + '</td></tr>';
  }).join('');
  const h = loss(4, H, T);
  get('survive').textContent = 'At width 4 a perfect strip has a ' + pct((1 - h) ** 100) +
    ' chance of staying perfect for 100 more attempts. Mean wait to its first defect is ' +
    (1 / h).toPrecision(4) + ' attempts.';
});

connect(['testWidth', 'testTemp'], () => {
  const W = value('testWidth'), T = value('testTemp'), Q = 3 * W + 6, n = 1e6;
  const certified = W === 16 && T === 1.5;
  const mu = 3 * n / Q * (certified ? 1 : Math.exp(-5.5 / T));
  const count = certified ? 54000 : Math.ceil(mu / 2);
  const expected = 6 * n / Q * equilibrium(W, 3, T).open;
  const lower = 1 - Math.exp(certified ? -((mu - count) ** 2) / (2 * mu) : -mu / 8) - expected;
  const event = 'no slips and at least ' + count.toLocaleString('en-US') + ' size reversals';
  get('million').textContent = 'In a million attempts the expected number of slips is ' +
    expected.toPrecision(4).replace('e-', 'e−') + '. ' + (lower >= .001
      ? 'The probability of ' + event + ' is at least ' +
        (Math.min(9999, Math.floor(10000 * lower)) / 100).toFixed(2) + '%.'
      : 'The bound gives no useful assurance of ' + event + '.');
});

get('activity').onclick = async () => {
  const out = get('confirmed');
  get('activity').disabled = true;
  out.textContent = 'Checking…';
  try {
    const { activity, slipBound } = await import('./activity.js');
    const [cost, n] = activity(), [upper, den] = slipBound();
    if (cost < 3_000_000 || upper * 1_000_000n >= 5167n * den) throw Error('Inequality failed');
    out.textContent = 'Verified for 16 × 3 at T = 1.5. Least total acceptance ' + (cost / 1e6) +
      ' at population ' + n + '. Expected slips below 0.005167. Joint probability above 99.48%.';
  } catch (e) {
    out.textContent = 'Check failed. ' + e.message;
  } finally {
    get('activity').disabled = false;
  }
};
