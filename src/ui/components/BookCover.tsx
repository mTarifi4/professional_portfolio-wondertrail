import type { Story } from '../../domain/story';
import styles from './BookCover.module.css';

interface BookCoverProps {
  story: Story;
  highlighted: boolean;
  onOpen: () => void;
}

/** A book on the shelf: its cover is the button that opens it. */
export function BookCover({ story, highlighted, onOpen }: BookCoverProps) {
  const { cover, title, ageRange } = story;
  return (
    <button
      type="button"
      className={highlighted ? `${styles.book} ${styles.highlighted}` : styles.book}
      onClick={onOpen}
    >
      {highlighted && <span className={styles.badge}>Just right for you</span>}
      <img
        className={styles.cover}
        src={cover.src}
        alt={cover.alt}
        width={cover.width}
        height={cover.height}
      />
      <span className={styles.title}>{title}</span>
      <span className={styles.ages}>
        Ages {ageRange.min}–{ageRange.max}
      </span>
    </button>
  );
}
