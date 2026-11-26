import type { Page } from '../../domain/story';
import { BubbleText } from './BubbleText';
import styles from './PageView.module.css';

interface PageViewProps {
  /** `null` renders the blank right-hand page that ends a book with an odd page count. */
  page: Page | null;
  debug?: boolean;
}

/** One comic page: the full-page art with each bubble's text positioned on top. */
export function PageView({ page, debug = false }: PageViewProps) {
  if (!page) {
    return <div className={styles.blank} data-testid="blank-page" />;
  }
  const { image, bubbles } = page;
  return (
    <div className={styles.page} style={{ aspectRatio: `${image.width} / ${image.height}` }}>
      <img
        className={styles.image}
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        draggable={false}
      />
      {bubbles.map((bubble) => (
        <BubbleText key={bubble.id} bubble={bubble} debug={debug} />
      ))}
    </div>
  );
}
