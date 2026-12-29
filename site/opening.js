// Sizes in the first 160 attempts at 16b0fefa557801fbca9ea8d7aa7e3dd47d4e92eb.
// Hexadecimal site of a reversal, or a dot for an unchanged configuration.
// No proposal, displacement or instruction for the next attempt survives here.
export const initial = 122;
const recording = [
  '...5.........8......b0.....815.0.23a18..',
  '..a40..........8.5..7...1.8..7.5.6a3..7.',
  '......0.a77.3..b.....................3..',
  '61.3.30.7..b..92.94....9b..a.....8....31',
].join('');

const path = [initial];
for (const site of recording) {
  path.push(path.at(-1) ^ (site === '.' ? 0 : 1 << parseInt(site, 16)));
}
export const opening = Object.freeze(path);
