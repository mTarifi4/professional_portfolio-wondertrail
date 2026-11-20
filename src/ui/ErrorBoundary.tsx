import { Component, type ErrorInfo, type ReactNode } from 'react';
import styles from './ErrorBoundary.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  failed: boolean;
}

/**
 * Catches any render error and shows a friendly restart screen instead of a blank page.
 * A class, because React only supports error boundaries as class components.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('WonderTrail hit an error', error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.failed) {
      return this.props.children;
    }
    return (
      <main className={styles.screen}>
        <p className={styles.icon} aria-hidden="true">
          🙈
        </p>
        <h1 className={styles.title}>Oops, let’s start again</h1>
        <p className={styles.detail}>Something went wrong, but your story is waiting.</p>
        {/* A full reload resets every bit of in-memory state, whatever broke. */}
        <button
          type="button"
          className={styles.restart}
          onClick={() => window.location.assign('/')}
        >
          Start again
        </button>
      </main>
    );
  }
}
