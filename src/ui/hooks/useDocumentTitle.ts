import { useEffect } from 'react';

export const APP_NAME = 'WonderTrail';

/** Sets the browser tab title to "<title> · WonderTrail", or just "WonderTrail" without a title. */
export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [title]);
}
