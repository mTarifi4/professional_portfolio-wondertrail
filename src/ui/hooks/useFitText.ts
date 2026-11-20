import { useLayoutEffect, type RefObject } from 'react';
import { FIT_TEXT, nextFontSize } from './fitText';

function fitsBox(element: HTMLElement): boolean {
  return element.scrollHeight <= element.clientHeight && element.scrollWidth <= element.clientWidth;
}

/**
 * Shrinks the element's font from FIT_TEXT.max in steps until its text fits, stopping at FIT_TEXT.min.
 * Measuring needs real layout, so the size is written straight to the element instead of going
 * through React state; that also avoids a re-render per step.
 */
function fit(element: HTMLElement): void {
  // Measure with normal wrapping so a long word makes the font shrink instead of being split.
  element.style.overflowWrap = 'normal';
  let size: number = FIT_TEXT.max;
  let fits: boolean;
  for (;;) {
    element.style.fontSize = `${size}cqw`;
    fits = fitsBox(element);
    const next = nextFontSize({ current: size, fits, min: FIT_TEXT.min, step: FIT_TEXT.step });
    if (next === undefined) break;
    size = next;
  }
  // Keep normal wrapping when the text fits: scroll sizes are rounded to whole pixels, so a word
  // that measured as fitting may overflow by a fraction and would then be split mid-word. Only at
  // the floor does the stylesheet's `overflow-wrap: anywhere` take over as the last resort.
  element.style.overflowWrap = fits ? 'normal' : '';
}

/** Keeps `text` inside the element: fits before paint, again once web fonts load, and on resize. */
export function useFitText(ref: RefObject<HTMLElement | null>, text: string): void {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    let active = true;
    fit(element);
    void document.fonts.ready.then(() => {
      if (active) fit(element);
    });
    const observer = new ResizeObserver(() => fit(element));
    observer.observe(element);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [ref, text]);
}
