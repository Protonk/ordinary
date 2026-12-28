import {sitting} from './light.js';
import {painter} from './painter.js';

const canvas = document.querySelector('canvas');
const draw = await painter(canvas);
const sample = sitting();
let seconds = 0, stamp;
function frame(now) {
  const dt = stamp === undefined ? 0 : (now-stamp)/1000;
  if (stamp === undefined || dt >= 1/31) {
    seconds += dt;
    stamp = now;
    draw(sample(seconds));
  }
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => {stamp = undefined});
requestAnimationFrame(frame);
