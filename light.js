import { states } from './material.js?accounts';
import { initial } from './opening.js';
import { showing } from './showing.js';
import { arm, fitted, settle } from './lead.js';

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

// A bounded lateral change of slope through one worked ruby.
// Reference the six equal orthogonal contacts at the opening of the window.
export function deflection(contacts) {
  const x = contacts - 6;
  return .25 * x / Math.hypot(3, x);
}

// Both views follow the same sequence of sizes. Time here is elapsed attempts
// since arrival, including the fraction used to interpolate the display.
function materialPath(ruby = false, lead = false) {
  const { advance } = showing();
  let tick = 0, last = initial, s = last;
  let mount = fitted, from = arm(mount), to = from;
  return (attempts) => {
    const time = attempts + 9.5;
    while (tick < Math.floor(time)) {
      last = s;
      s = advance();
      if (lead) {
        mount = settle(mount, s);
        from = to;
        to = arm(mount);
      }
      tick++;
    }
    const f = time - tick, w = f * f * (3 - 2 * f);
    const strain = states[last].strain * (1 - w) + states[s].strain * w;
    const frame = { strain, s, tick };
    // Ease the visible endpoints. Taking the square root after easing q
    // would move the arm at finite speed as it leaves its seat.
    if (lead) frame.bow = from * (1 - w) + to * w;
    if (ruby) {
      frame.bend = deflection(states[last].contacts) * (1 - w) + deflection(states[s].contacts) * w;
    }
    return frame;
  };
}

// The earlier instruments keep their original optics, clock and strain scale.
export function sitting() {
  const sample = materialPath();
  return (seconds) => ({ sun: sunlight(seconds), ...sample(seconds) });
}

// Figure 1 and the full window opt into the moving lead. Preserve the opening even when a slow
// display misses the first frame. Only the illumination repeats.
export function windowSitting({ ruby = true, lead = false } = {}) {
  const sample = materialPath(ruby, lead);
  const opening = sample(0).strain;
  return (seconds) => {
    const frame = sample(seconds / 8);
    const displayed = opening + (frame.strain - opening) / 6;
    return { sun: sunlight(seconds), ...frame, strain: displayed };
  };
}
