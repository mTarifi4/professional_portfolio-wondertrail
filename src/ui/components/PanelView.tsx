import type { Panel } from '../../domain/story';
import { BubbleText } from './BubbleText';
import styles from './PanelView.module.css';

interface PanelViewProps {
  panel: Panel;
  debug?: boolean;
}

/** One square comic panel: the art with each bubble's text positioned on top. */
export function PanelView({ panel, debug = false }: PanelViewProps) {
  const { image, bubbles } = panel;
  return (
    <div className={styles.panel}>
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
