import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDocumentTitle } from './useDocumentTitle';

describe('useDocumentTitle', () => {
  it('adds the app name after a screen title', () => {
    renderHook(() => useDocumentTitle('The Moon Garden'));
    expect(document.title).toBe('The Moon Garden · WonderTrail');
  });

  it('uses the app name alone without a title', () => {
    renderHook(() => useDocumentTitle());
    expect(document.title).toBe('WonderTrail');
  });

  it('follows title changes', () => {
    const { rerender } = renderHook(({ title }) => useDocumentTitle(title), {
      initialProps: { title: 'Pick a book' },
    });
    rerender({ title: 'Your score' });
    expect(document.title).toBe('Your score · WonderTrail');
  });
});
