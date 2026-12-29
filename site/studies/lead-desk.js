import { plate } from './lead-plate.js';

const get = (id) => document.getElementById(id);
const slide = get('phase'), hold = get('hold'), status = get('status');
const scan = get('scan'), report = get('count');
const prints = Array.from(document.querySelectorAll('figure canvas'));
const signed = (x) => (x < 0 ? '−' : '+') + Math.abs(x).toFixed(2);
function unavailable(error) {
  console.error(error);
  status.textContent =
    'The photographs require WebGL 2. The calculation and the recorded readings are linked below.';
  slide.disabled = hold.disabled = scan.disabled = true;
}
try {
  const [free, held] = await Promise.all([plate(get('free')), plate(get('held'))]);
  const sample = free.firstLook(), control = held.firstLook();
  document.querySelectorAll('#observed tr').forEach((tr, i) => {
    const a = sample[i], b = control[i];
    for (const value of [a.ruby.toFixed(2), b.ruby.toFixed(2), signed(a.ruby - b.ruby)]) {
      tr.insertCell().textContent = value;
    }
  });
  const captions = document.querySelectorAll('figcaption');
  function update() {
    try {
      const i = Number(slide.value);
      const { a, b, count } = (hold.checked ? held : free).compare(i, prints);
      const time = (start) => Number((start + i / 32).toFixed(5));
      slide.setAttribute('aria-valuetext', time(380) + ' and ' + time(428) + ' seconds');
      [a, b].forEach((photo, j) => {
        captions[j].textContent = time(380 + 48 * j) + ' s · ' + signed(photo.joint);
      });
      status.textContent = count === 0
        ? 'The two photographs match pixel for pixel.'
        : count.toLocaleString('en-US') + ' pixels differ. The red centres on the sill are ' +
          Math.abs(b.joint - a.joint).toFixed(2) + ' units apart.';
    } catch (e) {
      unavailable(e);
    }
  }
  scan.onclick = async () => {
    scan.disabled = true;
    try {
      let freePairs = 0, heldPairs = 0, opposite = 0, widest = 0;
      for (const [index, windowPlate] of [free, held].entries()) {
        for (let i = 0; i <= 256; i++) {
          if (i % 8 === 0) {
            report.textContent = (index ? 'Held' : 'Free') + ' · ' + i + ' of 257 pairs';
            await new Promise(requestAnimationFrame);
          }
          const { a, b, count } = windowPlate.compare(i);
          if (index === 0) {
            if (count) freePairs++;
            if (a.joint * b.joint < 0) opposite++;
            widest = Math.max(widest, Math.abs(b.spacing - a.spacing));
          } else if (count) heldPairs++;
        }
      }
      report.textContent = 'Of 257 pairs, ' + freePairs + ' differ with the lead free and ' +
        heldPairs +
        ' with it held. With the lead free the centres fall on opposite sides of the joint in ' +
        opposite + ' pairs. The largest change in spacing is ' + widest.toFixed(2) + ' stone units.';
      scan.disabled = false;
    } catch (e) {
      report.textContent = 'Comparison interrupted.';
      unavailable(e);
    }
  };
  slide.disabled = hold.disabled = scan.disabled = false;
  slide.oninput = hold.onchange = update;
  update();
} catch (e) {
  unavailable(e);
}
