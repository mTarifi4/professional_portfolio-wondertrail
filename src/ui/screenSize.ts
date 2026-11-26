/** Below this shortest side (CSS px) the book is too small to read: a phone. */
export const MIN_SHORT_SIDE_PX = 600;

export type ScreenSizeIssue = 'too-small' | 'portrait';

/** Why the app cannot be shown at this viewport size, or `null` if it can. */
export function screenSizeIssue(width: number, height: number): ScreenSizeIssue | null {
  if (Math.min(width, height) < MIN_SHORT_SIDE_PX) return 'too-small';
  if (height > width) return 'portrait';
  return null;
}
