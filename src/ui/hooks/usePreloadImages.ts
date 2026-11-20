import { useEffect, useState } from 'react';

// Joins the list into one string so callers can pass a fresh array every render without
// restarting the preload.
const SEPARATOR = '\n';

/** Resolves once the image is fetched and decoded. A broken image also resolves, so it never blocks. */
function preload(src: string): Promise<void> {
  const image = new Image();
  image.src = src;
  return image.decode().catch(() => undefined);
}

/** Starts loading the images ahead of use and reports whether all of them have finished. */
export function usePreloadImages(srcs: readonly string[]): boolean {
  const key = srcs.join(SEPARATOR);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const list = key === '' ? [] : key.split(SEPARATOR);
    void Promise.all(list.map(preload)).then(() => {
      if (active) setLoadedKey(key);
    });
    return () => {
      active = false;
    };
  }, [key]);

  return loadedKey === key;
}
