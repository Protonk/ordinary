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

// Trial only. A bounded lateral change of slope through one worked ruby.
// Reference the six equal orthogonal contacts at the opening of the window.
export function deflection(contacts) {
  const x = contacts - 6;
  return .25 * x / Math.hypot(3, x);
}

// Both views follow the same sequence of sizes. Time here is elapsed attempts
// since arrival, including the fraction used to interpolate the display.
function materialPath(ruby = false) {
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
    const frame = { strain, s, tick };
    if (ruby) {
      frame.bend = deflection(states[last].contacts) * (1 - w) + deflection(states[s].contacts) * w;
    }
    return frame;
  };
}

// The instruments keep their original clock and full strain scale.
export function sitting() {
  const sample = materialPath();
  return (seconds) => ({ sun: sunlight(seconds), ...sample(seconds) });
}

// Figure 1 and the full window. Preserve the opening even when a slow
// display misses the first frame. Only the illumination repeats.
export function windowSitting({ ruby = false } = {}) {
  const sample = materialPath(ruby);
  const opening = sample(0).strain;
  return (seconds) => {
    const frame = sample(seconds / 8);
    const displayed = opening + (frame.strain - opening) / 6;
    return { sun: sunlight(seconds), ...frame, strain: displayed };
  };
}
