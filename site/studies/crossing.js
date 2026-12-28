// A line with hard facilitation. Each element is a local rest length.
export function reach(d) {
  const out = [];
  for (let i = 1; i <= d; i++) out.push(i);
  for (let i = d - 1; i > 0; i--) out.push(i);
  return out;
}

// Three spin rows, a ring of carriers, one hole at 0. A gate is
// addressed by the edge starting at that column. Only the middle row
// changes along this particular path. No optimization of the hop energy.
export function ring(w) {
  return {
    gate: Array(w).fill(0),
    tag: Array.from({ length: w }, (_, i) => i),
    displacement: Array(w).fill(0),
    current: Array(w).fill(0),
  };
}

export function energy({ gate, tag }) {
  const w = gate.length;
  let E = 0, n = 0;
  const spin = [gate.map(() => 1), gate, gate.map(() => 0)];
  for (let i = 0; i < w; i++) {
    const j = (i + 1) % w;
    for (let r = 0; r < 3; r++) {
      n += spin[r][i];
      E += spin[r][i] === spin[r][j];
      if (r < 2) {
        E += spin[r][i] === spin[r + 1][i];
        E += .25 * (spin[r][i] === spin[r + 1][j]);
      }
    }
    E -= .5 * gate[i] * (Number(tag[i] !== 0) + Number(tag[j] !== 0));
  }
  return E + n * (3 * w - n) / (3 * w);
}

// Mutate one enabled degree of freedom. Edge swap needs an actual hole.
// Each gate reversal is facilitated by its permanently large upper neighbour
// along the path. A sequence is admissible if it uses only these operations.
export function act(a, i, hop) {
  const { gate, tag, current, displacement } = a, j = (i + 1) % gate.length;
  if (!hop) {
    gate[i] ^= 1;
    return;
  }
  if (!gate[i] || !!tag[i] === !!tag[j]) throw Error('Blocked edge');
  const sign = tag[i] ? 1 : -1;
  current[i] += sign;
  displacement[tag[i] || tag[j]] += sign;
  [tag[i], tag[j]] = [tag[j], tag[i]];
}

export function walk(w, steps, direction = 1, held = false) {
  const a = ring(w);
  if (held) a.gate.fill(1);
  const path = [];
  for (let t = 0; t < steps; t++) {
    const hole = a.tag.indexOf(0), i = direction > 0 ? hole : (hole + w - 1) % w;
    const hop = held || t % 3 === 1;
    act(a, i, hop);
    path.push([i, hop]);
    // Close the same gate after the crossing, even though the hole moved.
    if (!held && hop && t + 1 < steps) {
      act(a, i, false);
      path.push([i, false]);
      t++;
    }
  }
  return { ...a, path };
}
