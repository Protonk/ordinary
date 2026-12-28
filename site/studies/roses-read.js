// Two neighbouring rubies on the lower border. The labels refer to
// ideal points in maps.py before the texture's irregularities.
import { foot, seat } from '../sill.js';

export function ray({ sun: [L, D], strain }, i = 0) {
  const s = 1 + .088 * strain;
  const u = 272 + (136 + 68 * i) * s, height = 458 - 246 * s - foot;
  return [u + L * height, D * height];
}

export const estimate = (a, b) => ((b - a) / 68 - 1) / .088;

// Fixed apertures. No access to strain, sun or attempt number. Map
// their corners to find the search box, then test every pixel centre.
export function reader(w, h) {
  const { image, sill, pane } = seat(w, h);
  function aperture(l, r, lo, hi, onPane = false) {
    const map = onPane ? pane : sill;
    const box = [l, r].flatMap((u) => [lo, hi].map((v) => onPane ? image(u, 0, v) : image(u, v)));
    const xs = box.map((p) => p[0]), ys = box.map((p) => p[1]);
    const pixels = [];
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(h, Math.max(...ys)); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(w, Math.max(...xs)); x++) {
        const [u, v] = map(x + .5, y + .5);
        if (u >= l && u < r && v >= lo && v < hi) pixels.push([x + .5, y + .5, 4 * (x + w * (h - 1 - y))]);
      }
    }
    return (frame) => {
      let m = 0, X = 0, Y = 0;
      for (const [x, y, i] of pixels) {
        const weight = Math.max(0, frame[i] - Math.max(frame[i + 1], frame[i + 2]) - 24);
        X += weight * x;
        Y += weight * y;
        m += weight;
      }
      if (!m) return null;
      const x = X / m, y = Y / m;
      const [u, v] = map(x, y);
      return { x, y, u, v };
    };
  }
  const first = aperture(396, 456, 7, 47);
  const second = aperture(464, 522, 7, 47);
  const glass = aperture(377, 435, 196, 232, true);
  return {
    first,
    glass,
    pair(frame) {
      const a = first(frame), b = second(frame);
      return a && b ? { a, b, e: estimate(a.u, b.u) } : null;
    },
  };
}
