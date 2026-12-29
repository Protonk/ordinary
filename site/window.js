import { windowSitting } from './light.js?lead';
import { painter } from './painter.js?lead';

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
  }
}
const sample = windowSitting({
  ruby: canvas.hasAttribute('data-ruby'),
  lead: canvas.hasAttribute('data-lead'),
});
let seconds = 0, stamp, previous = -1;
function frame(now) {
  if (!draw) return;
  if (stamp !== undefined) seconds += (now - stamp) / 1000;
  stamp = now;
  // 1536 exactly representable phases. A slow display may miss exposures.
  // The showing advances through every intervening size transition.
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
});
canvas.addEventListener('webglcontextrestored', prepare);
await prepare();
