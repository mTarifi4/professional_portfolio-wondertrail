import { useEffect } from 'react';

export const APP_NAME = 'StoryBook';

/** Sets the browser tab title to "<title> · StoryBook", or just "StoryBook" without a title. */
export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [title]);
}
