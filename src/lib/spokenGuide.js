/**
 * The guide words as a screen reader should say them.
 * Some lines carry a countdown ("breathe out", then 3, 2, 1, 0), or are only a number. Seeing it helps,
 * but hearing it every second talks over the breath, so only the words are spoken.
 */
export function spokenGuide(text) {
  return (text || '').replace(/(^|\n)\d+$/, '');
}
