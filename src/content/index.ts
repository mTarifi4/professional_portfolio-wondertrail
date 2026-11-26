import { z } from 'zod';
import { StorySchema, type Story } from '../domain/story';

/** Parses one story file, failing loudly with the file name so a bad content commit is easy to find. */
export function parseStoryFile(file: string, data: unknown): Story {
  const result = StorySchema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid story file ${file}:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

const files = import.meta.glob<unknown>('./*.json', { eager: true, import: 'default' });

export const stories: readonly Story[] = Object.entries(files)
  .map(([file, data]) => parseStoryFile(file, data))
  .sort((a, b) => a.ageRange.min - b.ageRange.min);

export function getStory(id: string): Story | undefined {
  return stories.find((story) => story.id === id);
}
