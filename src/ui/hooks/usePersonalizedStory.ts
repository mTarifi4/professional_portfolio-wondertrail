import { useMemo } from 'react';
import { getStory } from '../../content';
import { WORST_CASE_NAME, personalize } from '../../domain/personalize';
import type { Story } from '../../domain/story';
import { useRequiredProfile } from '../profile/useProfile';
import { useDebug } from './useDebug';

/**
 * The story with the child's name filled in, or `undefined` for an unknown id. Debug mode uses the
 * worst-case name instead, to check text fit by eye.
 */
export function usePersonalizedStory(storyId: string | undefined): Story | undefined {
  const { name } = useRequiredProfile();
  const debug = useDebug();
  return useMemo(() => {
    const story = storyId === undefined ? undefined : getStory(storyId);
    return story && personalize(story, { name: debug ? WORST_CASE_NAME : name });
  }, [storyId, name, debug]);
}
