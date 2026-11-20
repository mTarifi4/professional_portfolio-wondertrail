import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { stories } from '../../content';
import { NAME_TOKEN, WORST_CASE_NAME } from '../../domain/personalize';
import { PROFILE_STORAGE_KEY, ProfileProvider } from '../profile/ProfileProvider';
import { usePersonalizedStory } from './usePersonalizedStory';

const storyId = stories[0]!.id;

function personalizedJson() {
  const { result } = renderHook(() => usePersonalizedStory(storyId), { wrapper: ProfileProvider });
  return JSON.stringify(result.current);
}

describe('usePersonalizedStory', () => {
  beforeEach(() => {
    sessionStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({ name: 'Ava', age: 7, avatarId: 'red-panda' }),
    );
  });

  afterEach(() => {
    sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('fills in the child’s name', () => {
    const json = personalizedJson();
    expect(json).toContain('Ava');
    expect(json).not.toContain(NAME_TOKEN);
  });

  it('uses the worst-case name in debug mode', () => {
    window.history.replaceState(null, '', '/?debug=1');
    expect(personalizedJson()).toContain(WORST_CASE_NAME);
  });

  it.each(['nope', undefined])('returns undefined for story id %s', (id) => {
    const { result } = renderHook(() => usePersonalizedStory(id), { wrapper: ProfileProvider });
    expect(result.current).toBeUndefined();
  });
});
