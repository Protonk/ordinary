import { bit } from '../material.js';

export function board(s, before = s) {
  const bits = Array.from({ length: 12 }, (_, i) => {
    const high = bit(s, i);
    return '<span aria-label="Site ' + i + (high ? ' large' : ' small') + '" class="' +
      (high ? 'big ' : '') + (high !== bit(before, i) ? 'flip' : '') + '">' + i + '</span>';
  });
  return '<div class="board">' + bits.join('') + '</div>';
}
