import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROFILE_STORAGE_KEY, ProfileProvider } from './ProfileProvider';
import { useProfile, useRequiredProfile } from './useProfile';

const preventDefault = (event: Event) => event.preventDefault();

/** React and jsdom both report errors thrown during render; these tests throw on purpose. */
function silenceRenderErrors() {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  window.addEventListener('error', preventDefault);
}

function restoreRenderErrors() {
  vi.restoreAllMocks();
  window.removeEventListener('error', preventDefault);
}

function renderProfile() {
  return renderHook(() => useProfile(), { wrapper: ProfileProvider });
}

describe('ProfileProvider', () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it('starts without a profile', () => {
    expect(renderProfile().result.current.profile).toBeNull();
  });

  it('saves a profile that survives a reload', () => {
    const first = renderProfile();
    act(() => first.result.current.setProfile({ name: 'Ava', age: 7, avatarId: 'red-panda' }));
    expect(first.result.current.profile).toEqual({ name: 'Ava', age: 7, avatarId: 'red-panda' });
    first.unmount();

    expect(renderProfile().result.current.profile).toEqual({
      name: 'Ava',
      age: 7,
      avatarId: 'red-panda',
    });
  });

  it('clears the profile from memory and storage', () => {
    sessionStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({ name: 'Ava', age: 7, avatarId: 'red-panda' }),
    );
    const { result } = renderProfile();
    act(() => result.current.clear());
    expect(result.current.profile).toBeNull();
    expect(sessionStorage.getItem(PROFILE_STORAGE_KEY)).toBeNull();
  });

  it.each([
    ['not JSON', '{oops'],
    ['an invalid profile', JSON.stringify({ name: 'Ava', age: 99, avatarId: 'red-panda' })],
    ['the wrong shape', JSON.stringify(['Ava', 7])],
  ])('ignores a stored value that is %s', (_, raw) => {
    sessionStorage.setItem(PROFILE_STORAGE_KEY, raw);
    expect(renderProfile().result.current.profile).toBeNull();
  });
});

describe('useProfile', () => {
  afterEach(restoreRenderErrors);

  it('fails clearly outside the provider', () => {
    silenceRenderErrors();
    expect(() => renderHook(() => useProfile())).toThrow(/inside ProfileProvider/);
  });
});

describe('useRequiredProfile', () => {
  afterEach(() => {
    sessionStorage.clear();
    restoreRenderErrors();
  });

  it('returns the stored profile', () => {
    sessionStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({ name: 'Ava', age: 7, avatarId: 'red-panda' }),
    );
    const { result } = renderHook(() => useRequiredProfile(), { wrapper: ProfileProvider });
    expect(result.current).toEqual({ name: 'Ava', age: 7, avatarId: 'red-panda' });
  });

  it('fails clearly without a profile', () => {
    silenceRenderErrors();
    expect(() => renderHook(() => useRequiredProfile(), { wrapper: ProfileProvider })).toThrow(
      /inside RequireProfile/,
    );
  });
});
