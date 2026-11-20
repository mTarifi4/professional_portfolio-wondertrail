import type { ReactNode } from 'react';
import type { Story } from '../../domain/story';
import { APP_NAME } from '../hooks/useDocumentTitle';
import styles from './CoverArt.module.css';

interface CoverArtProps {
  story: Story;
  /** The reader's name, shown as "Featuring …" on the book's own cover. */
  featuring?: string;
  /** Extra decoration over the cover, such as the "Just right for you" ribbon. */
  children?: ReactNode;
}

/** The cover art with the title set over it, as on the shelf and on the closed book. */
export function CoverArt({ story, featuring, children }: CoverArtProps) {
  const { cover, title, ageRange } = story;
  return (
    <div className={styles.cover}>
      <img
        className={styles.image}
        src={cover.src}
        alt={cover.alt}
        width={cover.width}
        height={cover.height}
        draggable={false}
      />
      <div className={featuring ? `${styles.overlay} ${styles.featured}` : styles.overlay}>
        <span className={styles.kicker}>A {APP_NAME} original</span>
        <span className={styles.title}>{title}</span>
        {featuring && <span className={styles.featuring}>Featuring {featuring}</span>}
        <span className={styles.ages}>
          Ages {ageRange.min}–{ageRange.max}
        </span>
      </div>
      {children}
    </div>
  );
}
