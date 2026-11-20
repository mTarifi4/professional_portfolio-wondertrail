import { describe, expect, it } from 'vitest';
import { validStory } from '../../domain/fixtures/validStory';
import type { Page } from '../../domain/story';
import { toSpreads } from './spreads';

const template = validStory.pages[0]!;
const pages = (count: number): Page[] =>
  Array.from({ length: count }, (_, i) => ({ ...template, id: `p${i + 1}` }));
const ids = (count: number) =>
  toSpreads(pages(count)).map(([left, right]) => [left.id, right?.id ?? null]);

describe('toSpreads', () => {
  it('pairs an even number of pages', () => {
    expect(ids(4)).toEqual([
      ['p1', 'p2'],
      ['p3', 'p4'],
    ]);
  });

  it('ends an odd number of pages with a blank right page', () => {
    expect(ids(3)).toEqual([
      ['p1', 'p2'],
      ['p3', null],
    ]);
  });

  it('gives a single page a blank partner', () => {
    expect(ids(1)).toEqual([['p1', null]]);
  });

  it('returns no spreads for no pages', () => {
    expect(ids(0)).toEqual([]);
  });
});
