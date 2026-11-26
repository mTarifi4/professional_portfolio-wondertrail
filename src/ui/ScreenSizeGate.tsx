import { useSyncExternalStore, type ReactNode } from 'react';
import styles from './ScreenSizeGate.module.css';
import { screenSizeIssue, type ScreenSizeIssue } from './screenSize';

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
    detail: 'Please open this link on a bigger screen.',
  },
  portrait: {
    icon: '🔄',
    title: 'Please turn your tablet sideways',
    detail: 'The book opens wide, like a real one.',
  },
};

/** Shows a friendly message instead of the app on phones and in portrait, live as the window changes. */
export function ScreenSizeGate({ children }: { children: ReactNode }) {
  const issue = useSyncExternalStore(subscribe, currentIssue);
  if (!issue) return children;

  const { icon, title, detail } = MESSAGES[issue];
  return (
    <main className={styles.gate}>
      <p className={styles.icon} aria-hidden="true">
        {icon}
      </p>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.detail}>{detail}</p>
    </main>
  );
}
