// Three rows of 1110. Column 4i+1 in the middle row can shrink exactly
// once. An ascending schedule of observed bins fixes the public record.
export function family(width, bin) {
  if (
    !Number.isInteger(width) || !Number.isInteger(Math.log2(width)) || width < 4 || width > 65536 ||
    !Number.isInteger(bin) || bin < 1 || width % bin
  ) throw RangeError('Expected a power-of-two width and a bin dividing it');
  const steps = width / 4;
  const perBin = Math.max(1, bin / 4);
  let ways = 1n;
  for (let i = 2; i <= perBin; i++) ways *= BigInt(i);
  const count = ways ** BigInt(steps / perBin);
  const bits = count === 1n ? 0 : (count - 1n).toString(2).length;
  const start = Uint8Array.from({ length: 3 * width }, (_, i) => +(i % 4 !== 3));

  // Extract the lexicographic digits backwards. At slot t the number of
  // available columns is perBin - (t % perBin), even in the next bin.
  function history(rank) {
    if (typeof rank !== 'bigint' || rank < 0n || rank >= count) throw RangeError('Rank out of range');
    // Complementing all columns inside each bin reverses the order.
    const mirror = rank > count / 2n;
    if (mirror) rank = count - 1n - rank;
    const codes = new Uint32Array(steps);
    for (let t = steps - 1; t >= 0 && rank; t--) {
      const radix = BigInt(perBin - t % perBin);
      codes[t] = Number(rank % radix);
      rank /= radix;
    }
    // A complete tree of remaining column counts. Reuse it for each bin.
    const tree = new Uint32Array(2 * perBin);
    for (let base = 0; base < steps; base += perBin) {
      tree.fill(1, perBin);
      for (let i = perBin - 1; i > 0; i--) tree[i] = tree[2 * i] + tree[2 * i + 1];
      for (let t = base; t < base + perBin; t++) {
        let k = codes[t], i = 1;
        while (i < perBin) {
          tree[i]--;
          i *= 2;
          if (k >= tree[i]) {
            k -= tree[i];
            i++;
          }
        }
        tree[i]--;
        const local = i - perBin;
        codes[t] = width + 4 * (base + (mirror ? perBin - 1 - local : local)) + 1;
      }
    }
    return { w: width, h: 3, start: start.slice(), codes };
  }

  return { steps, perBin, count, bits, history };
}
