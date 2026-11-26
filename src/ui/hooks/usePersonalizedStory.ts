import { useMemo } from 'react';
import { getStory } from '../../content';
import { personalize } from '../../domain/personalize';
import type { Story } from '../../domain/story';
import { useReaderName } from './useReaderName';

/** The story with the reader's name filled in, or `undefined` for an unknown id. */
export function usePersonalizedStory(storyId: string | undefined): Story | undefined {
  const name = useReaderName();
  return useMemo(() => {
    const story = storyId === undefined ? undefined : getStory(storyId);
    return story && personalize(story, { name });
  }, [storyId, name]);
}
