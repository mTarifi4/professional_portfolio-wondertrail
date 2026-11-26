import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useDebug } from './useDebug';

function debugAt(url: string): boolean {
  window.history.replaceState(null, '', url);
  return renderHook(() => useDebug()).result.current;
}

describe('useDebug', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('is on with ?debug=1', () => {
    expect(debugAt('/read/x?debug=1')).toBe(true);
  });

  it('is on alongside other parameters', () => {
    expect(debugAt('/?playground=panels&debug=1')).toBe(true);
  });

  it.each(['/', '/?debug=0', '/?debug=true', '/?debug'])('is off for %s', (url) => {
    expect(debugAt(url)).toBe(false);
  });
});
