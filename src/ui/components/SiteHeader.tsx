import type { ReactNode } from 'react';
import { BrandMark } from './BrandMark';
import styles from './SiteHeader.module.css';

/** The brand on the left and a screen-specific note or control on the right. */
export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className={styles.header}>
      <BrandMark />
      {children}
    </header>
  );
}
