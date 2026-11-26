import {
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import styles from './ScreenSizeGate.module.css';
import { screenSizeIssue, type ScreenSizeIssue } from './screenSize';

/** How long the warning stays before it fades away on its own. */
export const NOTICE_MS = 4000;

function subscribe(onChange: () => void): () => void {
  // Rotating a device fires `resize` too, so this also covers orientation changes.
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

function currentIssue(): ScreenSizeIssue | null {
  return screenSizeIssue(window.innerWidth, window.innerHeight);
}

const MESSAGES: Record<ScreenSizeIssue, { icon: string; title: string; detail: string }> = {
  'too-small': {
    icon: '💻',
    title: 'WonderTrail works best on a tablet or computer',
    detail: 'You can keep going, but the book will be small on this screen.',
  },
  portrait: {
    icon: '🔄',
    title: 'Please turn your tablet sideways',
    detail: 'The book opens wide, like a real one.',
  },
};

/**
 * On phones and in portrait, warns over the app for a few seconds, then gets out of the way. The app
 * is always rendered underneath. Once dismissed (or timed out) the warning stays away for the visit.
 */
export function ScreenSizeGate({ children }: { children: ReactNode }) {
  const issue = useSyncExternalStore(subscribe, currentIssue);
  const [dismissed, setDismissed] = useState(false);
  const showNotice = issue !== null && !dismissed;

  useEffect(() => {
    if (!showNotice) return;
    const timer = window.setTimeout(() => setDismissed(true), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [showNotice]);

  return (
    <>
      {children}
      {showNotice && (
        <div
          className={styles.notice}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="screen-size-title"
          aria-describedby="screen-size-detail"
          style={{ '--notice-ms': `${NOTICE_MS}ms` } as CSSProperties}
        >
          <p className={styles.icon} aria-hidden="true">
            {MESSAGES[issue].icon}
          </p>
          <h2 id="screen-size-title" className={styles.title}>
            {MESSAGES[issue].title}
          </h2>
          <p id="screen-size-detail" className={styles.detail}>
            {MESSAGES[issue].detail}
          </p>
          {/* A dialog moves focus into itself; this is its only action. */}
          <button
            type="button"
            className={styles.continue}
            onClick={() => setDismissed(true)}
            autoFocus
          >
            Continue anyway
          </button>
        </div>
      )}
    </>
  );
}
