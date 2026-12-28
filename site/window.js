import { sitting } from './light.js';
import { painter } from './painter.js';

const canvas = document.querySelector('canvas');
let draw;
async function prepare() {
  try {
    draw = await painter(canvas);
    previous = -1;
    requestAnimationFrame(frame);
  } catch (error) {
    console.error(error);
    canvas.style.visibility = 'hidden';
    document.body.classList.add('still');
  }
}
const sample = sitting();
let seconds = 0, stamp, previous = -1;
function frame(now) {
  if (!draw) return;
  if (stamp !== undefined) seconds += (now - stamp) / 1000;
  stamp = now;
  // 1536 exactly representable phases. A slow display may miss exposures.
  // The sampler still performs every intervening material attempt.
  const exposure = Math.floor(seconds * 32);
  if (exposure !== previous) {
    draw(sample(exposure / 32));
    if (previous === -1) canvas.style.visibility = 'visible';
    previous = exposure;
  }
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => {
  stamp = undefined;
});
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  draw = undefined;
  stamp = undefined;
  canvas.style.visibility = 'hidden';
  document.body.classList.add('still');
});
canvas.addEventListener('webglcontextrestored', prepare);
await prepare();
