/**
 * Approximate set width of a word in Manjari, in letter units. Stacked conjuncts share one
 * letter's width and below-base signs add almost none, so plain character counts mislead.
 */
function units(word: string) {
  let w = 0;
  for (const ch of word.replace(/\u0D4D[\u0D15-\u0D39]/g, "")) {
    if (/[\u0D41-\u0D44\u0D4D\u200C\u200D]/.test(ch)) w += 0.1;
    else if (/[\u0D02\u0D03\u0D3E-\u0D40\u0D46\u0D47\u0D57]/.test(ch)) w += 0.62;
    else if (/[\u0D48\u0D4A-\u0D4C]/.test(ch)) w += 1.2;
    else if (/[\u0D00-\u0D7F]/.test(ch)) w += 1.05;
    else w += 0.66;
  }
  return w;
}

/** A closing number stays with the word before it ("Vaidyachinthamani 700"). */
export const keepNumber = (title: string) => title.replace(/\s+(\d+)$/, "\u00A0$1");

/** Largest type size, as a percentage of the container width, at which the longest word fits `measure` percent. */
export function fitToWidth(title: string, measure: number, joinNumber = true) {
  const longest = Math.max(...(joinNumber ? keepNumber(title) : title).split(/[^\S\u00A0]+/).map(units), 1);
  return Math.round((measure / (longest * 0.84)) * 100) / 100;
}
