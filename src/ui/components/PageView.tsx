import type { Page } from '../../domain/story';
import { PanelView } from './PanelView';
import styles from './PageView.module.css';

interface PageViewProps {
  /** `null` renders the blank right-hand page that ends a book with an odd page count. */
  page: Page | null;
  debug?: boolean;
}

/** One book page: the top and bottom panels stacked with no gap (gutters are in the art). */
export function PageView({ page, debug = false }: PageViewProps) {
  if (!page) {
    return <div className={styles.page} data-testid="blank-page" />;
  }
  const [top, bottom] = page.panels;
  return (
    <div className={styles.page}>
      <PanelView panel={top} debug={debug} />
      <PanelView panel={bottom} debug={debug} />
    </div>
  );
}
