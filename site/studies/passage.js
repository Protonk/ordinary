import { energy, walk } from './crossing.js';
const get = (id) => document.getElementById(id);
const t = get('step');
function show() {
  const w = Number(get('width').value), held = get('gates').value === 'held', d = +get('sense').value;
  const period = w * (held ? 1 : 3);
  t.max = period * (w - 1);
  const a = walk(w, +t.value, d, held);
  const R = 116,
    xy = (i, r) => [160 + r * Math.sin(2 * Math.PI * i / w), 160 - r * Math.cos(2 * Math.PI * i / w)];
  let svg = '';
  for (let i = 0; i < w; i++) {
    const [x, y] = xy(i, R), [u, v] = xy(i + 1, R), [cx, cy] = xy(i + .5, R + 22);
    const line = a.gate[i]
      ? 'stroke="#923929" stroke-width="8"'
      : 'stroke="#bcb4a7" stroke-width="2" stroke-dasharray="4 4"';
    svg += '<path d="M' + x + ' ' + y + ' A116 116 0 0 1 ' + u + ' ' + v + '" ' + line + ' fill="none"/>' +
      '<text x="' + cx + '" y="' + cy + '" fill="#923929">' + a.current[i] + '</text>';
  }
  for (let i = 0; i < w; i++) {
    const [x, y] = xy(i, R);
    svg += '<circle cx="' + x + '" cy="' + y + '" r="18" stroke="#244e8a" fill="' +
      (a.tag[i] ? '#244e8a' : '#fcfaf5') + '"/>' +
      '<text fill="white" x="' + x + '" y="' + y + '">' + (a.tag[i] || '') + '</text>';
  }
  get('ring').innerHTML = svg + '<text x="160" y="147">Crossings</text><text x="160" y="172">' +
    a.current.reduce((s, x) => s + Math.abs(x), 0) + '</text>';
  get('action').textContent = 'Move ' + t.value + ' of ' + t.max;
  get('read').textContent = 'Total energy ' + energy(a).toFixed(4) + ' · vacancy at ' + a.tag.indexOf(0) +
    ' · travel of carrier 1 in edges ' + a.displacement[1] + ' · current across the last edge ' +
    a.current[w - 1] + '.';
  get('lap').onclick = () => {
    t.value = (1 + Math.floor(t.value / period)) * period;
    show();
  };
}
t.oninput = show;
for (const id of ['width', 'gates', 'sense']) {
  get(id).onchange = () => {
    t.value = 0;
    show();
  };
}
get('next').onclick = () => {
  t.value = t.value === t.max ? 0 : Number(t.value) + 1;
  show();
};
get('home').onclick = () => {
  t.value = t.max;
  show();
};
get('reset').onclick = () => {
  t.value = 0;
  show();
};
show();
