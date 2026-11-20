import type { Story } from '../../domain/story';
import styles from './BookCover.module.css';
import { CoverArt } from './CoverArt';
import { Icon } from './Icon';

interface BookCoverProps {
  story: Story;
  highlighted: boolean;
  onOpen: () => void;
}

/** A book on the shelf: its cover, what it is about, and the button that opens it. */
export function BookCover({ story, highlighted, onOpen }: BookCoverProps) {
  const { title, description, ageRange, pages, quiz } = story;
  return (
    <article className={highlighted ? `${styles.card} ${styles.highlighted}` : styles.card}>
      <div className={styles.cover}>
        <CoverArt story={story}>
          {highlighted && (
            <span className={styles.ribbon}>
              <Icon name="star" size={13} /> Just right for you
            </span>
          )}
        </CoverArt>
      </div>
      <div className={styles.copy}>
        <p className={styles.overline}>
          <span>
            Ages {ageRange.min}–{ageRange.max}
          </span>
          <span className={styles.length}>
            {pages.length} pages · {quiz.questions.length} questions
          </span>
        </p>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
        <button
          type="button"
          className={highlighted ? styles.openPrimary : styles.openSecondary}
          onClick={onOpen}
          aria-label={`Open ${title}`}
        >
          {highlighted ? 'Open your book' : 'Open this book'}
          <Icon name="arrow-right" size={18} />
        </button>
      </div>
    </article>
  );
}
