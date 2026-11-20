import type { Page } from '../../domain/story';

/** A two-page spread: the left page and the right page, or `null` for a blank right page. */
export type Spread = readonly [left: Page, right: Page | null];

/** Pairs pages into spreads in reading order; an odd page count ends with a blank right page. */
export function toSpreads(pages: readonly Page[]): Spread[] {
  const spreads: Spread[] = [];
  for (let i = 0; i < pages.length; i += 2) {
    const left = pages[i];
    if (left) {
      spreads.push([left, pages[i + 1] ?? null]);
    }
  }
  return spreads;
}
