import { describe, expect, it } from 'vitest';
import { FIT_TEXT, nextFontSize } from './fitText';

describe('nextFontSize', () => {
  it('stops when the text fits', () => {
    expect(nextFontSize({ current: 5, fits: true, min: 2, step: 0.5 })).toBeUndefined();
  });

  it('steps down when the text does not fit', () => {
    expect(nextFontSize({ current: 5, fits: false, min: 2, step: 0.5 })).toBe(4.5);
  });

  it('never goes below the floor', () => {
    expect(nextFontSize({ current: 2.2, fits: false, min: 2, step: 0.5 })).toBe(2);
  });

  it('stops at the floor even if the text still does not fit', () => {
    expect(nextFontSize({ current: 2, fits: false, min: 2, step: 0.5 })).toBeUndefined();
  });

  it('reaches the floor from the maximum in a bounded number of steps', () => {
    const sizes: number[] = [];
    let size: number | undefined = FIT_TEXT.max;
    while (size !== undefined) {
      sizes.push(size);
      size = nextFontSize({ current: size, fits: false, min: FIT_TEXT.min, step: FIT_TEXT.step });
    }
    expect(sizes.at(-1)).toBe(FIT_TEXT.min);
    expect(sizes).toHaveLength((FIT_TEXT.max - FIT_TEXT.min) / FIT_TEXT.step + 1);
  });
});
