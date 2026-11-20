/**
 * Bubble font sizes, in `cqw` (percent of the page width). Because the unit scales with the page,
 * a size that fits at one page width fits at every width.
 * On a laptop spread each page is about 575 px wide: 4cqw ≈ 23 px and the 1.75cqw floor ≈ 10 px,
 * which only the longest lines with a 12-letter name reach.
 */
export const FIT_TEXT = {
  max: 4,
  min: 1.75,
  step: 0.125,
} as const;

export interface FitState {
  current: number;
  fits: boolean;
  min: number;
  step: number;
}

/** The next font size to try, or `undefined` when the search is over (the text fits, or the floor is reached). */
export function nextFontSize({ current, fits, min, step }: FitState): number | undefined {
  if (fits || current <= min) {
    return undefined;
  }
  return Math.max(min, current - step);
}
