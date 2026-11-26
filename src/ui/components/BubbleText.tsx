import { useRef } from 'react';
import type { SpeechBubble } from '../../domain/story';
import { useFitText } from '../hooks/useFitText';
import styles from './BubbleText.module.css';

interface BubbleTextProps {
  bubble: SpeechBubble;
  debug?: boolean;
}

/** Bubble text laid over the empty bubble drawn in the art, placed by percent of the panel. */
export function BubbleText({ bubble, debug = false }: BubbleTextProps) {
  const textRef = useRef<HTMLParagraphElement>(null);
  useFitText(textRef, bubble.text);
  const { x, y, width, height } = bubble.box;

  return (
    <div
      className={debug ? `${styles.bubble} ${styles.debug}` : styles.bubble}
      style={{ left: `${x}%`, top: `${y}%`, width: `${width}%`, height: `${height}%` }}
      data-testid={`bubble-${bubble.id}`}
    >
      <p ref={textRef} className={styles.text}>
        {bubble.text}
      </p>
      {debug && (
        <span className={styles.debugLabel} aria-hidden="true">
          {bubble.id}
        </span>
      )}
    </div>
  );
}
