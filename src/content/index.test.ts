import { describe, expect, it } from 'vitest';
import { validStory } from '../domain/fixtures/validStory';
import { getStory, parseStoryFile, stories } from './index';

describe('content loader', () => {
  it('loads both stories, youngest first', () => {
    expect(stories.map((story) => story.id)).toEqual(['cookie-crusader', 'quantum-maze']);
  });

  it('finds a story by id', () => {
    expect(getStory('quantum-maze')?.title).toBe('Cookie Scout and the Quantum Maze');
  });

  it('returns undefined for an unknown id', () => {
    expect(getStory('nope')).toBeUndefined();
  });

  it('names the file and the problem when a story is invalid', () => {
    const broken = { ...validStory, title: '' };
    expect(() => parseStoryFile('./broken.json', broken)).toThrow(
      /Invalid story file \.\/broken\.json:\n.*Title must not be empty/,
    );
  });
});
