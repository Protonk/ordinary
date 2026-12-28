// Origin of the image plane at the lower right corner of the glass.
// u along the sill, d into the room, h up the pane, all in stone units.
export const foot = 186, edge = 544, depth = 83, joint = 425;
const tilt = [.00033, -.00021];

export function seat(w, h) {
  const aspect = w / h, wide = Math.max(0, Math.min(1, (aspect - .5) / 1.1));
  // Limit both spans. Only the foreshortening changes for panoramic views.
  const unit = Math.min(404 / w, (318 + 40 * Math.max(0, 2 - 2 * aspect)) / h);
  const rise = Math.min(.31, .49 / aspect);
  const side = .35 + .45 * wide;
  const drop = Math.min(1.16 - .19 * wide, 1.84 / aspect);
  const x0 = w * (.855 - .055 * wide), y0 = h * (.509 - .064 * wide);
  function image(u, d, h = foot) {
    const x = u - edge + side * d, y = foot - h + drop * d - rise * x;
    const k = unit * (1 - tilt[0] * y - tilt[1] * x);
    return [x0 + x / k, y0 + y / k];
  }
  function plane(x, y) {
    const a = (x - x0) * unit, b = (y - y0) * unit;
    const k = 1 + tilt[0] * b + tilt[1] * a;
    return [edge + a / k, (b + rise * a) / k];
  }
  function sill(x, y) {
    const [u, z] = plane(x, y);
    return [u - side * z / drop, z / drop];
  }
  function pane(x, y) {
    const [u, z] = plane(x, y);
    return [u, foot - z];
  }
  return {
    camera: [x0, y0, unit, rise],
    projection: [side, ...tilt],
    stone: [edge, foot, depth, drop],
    image,
    sill,
    pane,
  };
}
