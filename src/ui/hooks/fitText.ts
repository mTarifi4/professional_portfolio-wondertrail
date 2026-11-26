/**
 * Bubble font sizes, in `cqw` (percent of the panel width). Because the unit scales with the panel,
 * a size that fits at one panel width fits at every width.
 * At a 1024 px panel, 5.5cqw ≈ 56 px and 2.5cqw ≈ 26 px; on a 450 px tablet panel ≈ 25 px and 11 px.
 */
export const FIT_TEXT = {
  max: 5.5,
  min: 2.5,
  step: 0.25,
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
