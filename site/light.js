import { specimen, states } from './material.js';

export const period = 48, seed = 0x6f726e, initial = 122;
export function sunlight(seconds) {
  const angle = 2 * Math.PI * ((seconds % period) / period) + .35;
  // Along the wall and into the room, per unit drop.
  return [
    .54 + .34 * Math.sin(angle),
    .98 + .15 * Math.cos(angle),
    1 + .12 * Math.sin(angle - .8) + .06 * Math.cos(3 * angle),
  ];
}

// Only the illumination repeats. Retain the current and previous plate
// readings to give the eye a short exposure across a jump.
export function sitting() {
  const step = specimen(initial, seed);
  let tick = 0, last = initial, s = last;
  return (seconds) => {
    const time = seconds + 9.5;
    while (tick < Math.floor(time)) {
      last = s;
      s = step().s;
      tick++;
    }
    const f = time - tick, w = f * f * (3 - 2 * f);
    const strain = states[last].strain * (1 - w) + states[s].strain * w;
    return { sun: sunlight(seconds), strain, s, tick };
  };
}
