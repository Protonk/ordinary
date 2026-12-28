// Pixel trial from the first expedition. This deliberately grants a coarse
// landmark finder and the nominal course lines. It is not blind segmentation.
import { floorAt, ruler, seat, strain } from './roses.js';

export function ruby(frame, width, height, seed) {
  const [cx, cy] = seed.map((a) => 8 * Math.round(a / 8));
  let mass = 0, X = 0, Y = 0;
  for (let y = Math.max(0, cy - 12); y < Math.min(height, cy + 12); y++) {
    for (let x = Math.max(0, cx - 12); x < Math.min(width, cx + 12); x++) {
      if ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 > 144) continue;
      const i = 4 * (x + (height - 1 - y) * width);
      const weight = Math.max(0, frame[i] - Math.max(frame[i + 1], frame[i + 2]) - 24);
      mass += weight;
      X += weight * (x + .5);
      Y += weight * (y + .5);
    }
  }
  return mass ? [X / mass, Y / mass] : null;
}

export function photometry(frame, data) {
  const project = seat(640, 400);
  const read = ruler([217, 434, 651].map((d) => [[0, d], [500, d]].map(project)));
  const [A, B] = [0, 544].map((z) => ruby(frame, 640, 400, project(floorAt(data, z))));
  if (!A || !B) return null;
  return { A, B, e: strain(read(A) + 1, read(B) + 1, 544) };
}
