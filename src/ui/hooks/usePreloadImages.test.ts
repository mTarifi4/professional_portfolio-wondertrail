import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePreloadImages } from './usePreloadImages';

const requested: string[] = [];
const pending = new Map<string, { resolve: () => void; reject: () => void }>();

/** A stand-in for `Image` whose decode() settles only when the test says so. */
class ControlledImage {
  src = '';
  decode(): Promise<void> {
    requested.push(this.src);
    return new Promise((resolve, reject) => {
      pending.set(this.src, { resolve, reject: () => reject(new Error('broken')) });
    });
  }
}

describe('usePreloadImages', () => {
  beforeEach(() => {
    requested.length = 0;
    pending.clear();
    vi.stubGlobal('Image', ControlledImage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requests every image and reports loaded only when all have finished', async () => {
    const { result } = renderHook(() => usePreloadImages(['/a.webp', '/b.webp']));
    expect(requested).toEqual(['/a.webp', '/b.webp']);
    expect(result.current).toBe(false);

    pending.get('/a.webp')?.resolve();
    await Promise.resolve();
    expect(result.current).toBe(false);

    pending.get('/b.webp')?.resolve();
    await waitFor(() => expect(result.current).toBe(true));
  });

  it('does not let a broken image block loading', async () => {
    const { result } = renderHook(() => usePreloadImages(['/broken.webp']));
    pending.get('/broken.webp')?.reject();
    await waitFor(() => expect(result.current).toBe(true));
  });

  it('does not restart when given an equal array on re-render', () => {
    const { rerender } = renderHook(({ srcs }) => usePreloadImages(srcs), {
      initialProps: { srcs: ['/a.webp'] },
    });
    rerender({ srcs: ['/a.webp'] });
    expect(requested).toEqual(['/a.webp']);
  });

  it('reports not loaded again when the list changes', async () => {
    const { result, rerender } = renderHook(({ srcs }) => usePreloadImages(srcs), {
      initialProps: { srcs: ['/a.webp'] },
    });
    pending.get('/a.webp')?.resolve();
    await waitFor(() => expect(result.current).toBe(true));

    rerender({ srcs: ['/c.webp'] });
    expect(result.current).toBe(false);
  });

  it('is loaded straight away for an empty list', async () => {
    const { result } = renderHook(() => usePreloadImages([]));
    await waitFor(() => expect(result.current).toBe(true));
  });
});
