import { states } from './material.js?accounts';
import { initial } from './opening.js';
import { showing } from './showing.js';

export { initial };
export const period = 48;
export function sunlight(seconds) {
  const angle = 2 * Math.PI * ((seconds % period) / period) + .35;
  // Along the wall and into the room, per unit drop.
  return [
    .54 + .34 * Math.sin(angle),
    .98 + .15 * Math.cos(angle),
    1 + .12 * Math.sin(angle - .8) + .06 * Math.cos(3 * angle),
  ];
}

// Both views follow the same sequence of sizes. Time here is elapsed attempts
// since arrival, including the fraction used to interpolate the display.
function materialPath() {
  const { advance } = showing();
  let tick = 0, last = initial, s = last;
  return (attempts) => {
    const time = attempts + 9.5;
    while (tick < Math.floor(time)) {
      last = s;
      s = advance();
      tick++;
    }
    const f = time - tick, w = f * f * (3 - 2 * f);
    const strain = states[last].strain * (1 - w) + states[s].strain * w;
    return { strain, s, tick };
  };
}

// The instruments keep their original clock and full strain scale.
export function sitting() {
  const sample = materialPath();
  return (seconds) => ({ sun: sunlight(seconds), ...sample(seconds) });
}

// Figure 1 and the full window. Preserve the opening even when a slow
// display misses the first frame. Only the illumination repeats.
export function windowSitting() {
  const sample = materialPath();
  const opening = sample(0).strain;
  return (seconds) => {
    const { strain, s, tick } = sample(seconds / 8);
    const displayed = opening + (strain - opening) / 6;
    return { sun: sunlight(seconds), strain: displayed, s, tick };
  };
}
