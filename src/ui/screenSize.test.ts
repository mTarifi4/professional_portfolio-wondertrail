import { describe, expect, it } from 'vitest';
import { screenSizeIssue } from './screenSize';

describe('screenSizeIssue', () => {
  it.each([
    ['desktop', 1440, 900, null],
    ['landscape tablet', 1180, 820, null],
    ['square window', 800, 800, null],
    ['portrait tablet', 820, 1180, 'portrait'],
    ['landscape phone', 844, 390, 'too-small'],
    ['portrait phone', 390, 844, 'too-small'],
    ['just big enough', 900, 600, null],
    ['just too small', 900, 599, 'too-small'],
  ] as const)('%s (%i × %i) → %s', (_, width, height, expected) => {
    expect(screenSizeIssue(width, height)).toBe(expected);
  });
});
