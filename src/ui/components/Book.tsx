import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react';
import type { Page, Story } from '../../domain/story';
import { useDebug } from '../hooks/useDebug';
import { usePreloadImages } from '../hooks/usePreloadImages';
import styles from './Book.module.css';
import { PageView } from './PageView';
import { toSpreads } from './spreads';

interface BookProps {
  story: Story;
  onFinish: () => void;
}

/** What one half of the open book shows. `empty` is the bare left half beside the closed cover. */
type Face = { kind: 'empty' } | { kind: 'cover' } | { kind: 'page'; page: Page | null };

interface View {
  left: Face;
  right: Face;
}

/** View 0 is the closed book (cover on the right); every later view is a spread. */
type Views = readonly [View, ...View[]];

interface Turn {
  from: number;
  to: number;
}

const SWIPE_THRESHOLD_PX = 40;

function toViews(pages: readonly Page[]): Views {
  return [
    { left: { kind: 'empty' }, right: { kind: 'cover' } },
    ...toSpreads(pages).map(([left, right]): View => ({
      left: { kind: 'page', page: left },
      right: { kind: 'page', page: right },
    })),
  ];
}

function pageImages(view: View | undefined): string[] {
  if (!view) return [];
  return [view.left, view.right].flatMap((face) =>
    face.kind === 'page' && face.page ? [face.page.image.src] : [],
  );
}

function viewLabel(story: Story, index: number): string {
  if (index === 0) return `${story.title}, cover`;
  const first = index * 2 - 1;
  const total = story.pages.length;
  return first < total
    ? `Pages ${first} and ${first + 1} of ${total}`
    : `Page ${first} of ${total}`;
}

/**
 * The cover, then two-page spreads, turned with a CSS 3D page flip.
 *
 * A turn is one leaf hinged at the spine over the right half. Underneath it, the left half shows the
 * earlier view's left page and the right half the later view's right page; the leaf's front is the
 * earlier view's right page and its back the later view's left page. Turning forward rotates the leaf
 * from 0° to -180°, turning back from -180° to 0°, so both directions (and opening the cover) share
 * one mechanism.
 */
export function Book({ story, onFinish }: BookProps) {
  const debug = useDebug();
  const views = useMemo(() => toViews(story.pages), [story.pages]);
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const swipeStartX = useRef<number | null>(null);

  const coverLoaded = usePreloadImages([story.cover.src]);
  usePreloadImages(pageImages(views[index + 1]));

  const lastIndex = views.length - 1;
  const atEnd = index === lastIndex && !turn;

  const turnTo = useCallback(
    (to: number) => {
      if (turn || to < 0 || to > lastIndex) return;
      setTurn({ from: index, to });
    },
    [turn, index, lastIndex],
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight') turnTo(index + 1);
      if (event.key === 'ArrowLeft') turnTo(index - 1);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [turnTo, index]);

  function finishTurn(event: AnimationEvent) {
    if (event.target !== event.currentTarget || !turn) return;
    setIndex(turn.to);
    setTurn(null);
  }

  function onPointerDown(event: PointerEvent) {
    swipeStartX.current = event.clientX;
  }

  function onPointerUp(event: PointerEvent) {
    const startX = swipeStartX.current;
    swipeStartX.current = null;
    if (startX === null) return;
    const distance = event.clientX - startX;
    if (distance <= -SWIPE_THRESHOLD_PX) turnTo(index + 1);
    if (distance >= SWIPE_THRESHOLD_PX) turnTo(index - 1);
  }

  function renderFace(face: Face): ReactNode {
    switch (face.kind) {
      case 'empty':
        return null;
      case 'cover':
        return (
          <div className={styles.cover}>
            <img
              className={coverLoaded ? styles.coverImage : `${styles.coverImage} ${styles.hidden}`}
              src={story.cover.src}
              alt={story.cover.alt}
              draggable={false}
            />
            {!coverLoaded && <p className={styles.loading}>Loading…</p>}
          </div>
        );
      case 'page':
        return <PageView page={face.page} debug={debug} />;
    }
  }

  const earlier = views[turn ? Math.min(turn.from, turn.to) : index] ?? views[0];
  const later = views[turn ? Math.max(turn.from, turn.to) : index] ?? views[0];
  const closed = (turn ? turn.to : index) === 0;
  // Every page of a story has the same size (content rule 9), so the first page sets the spread shape.
  const { width, height } = story.pages[0]?.image ?? story.cover;
  const pageRatio = width / height;
  const paper = (face: Face) => (face.kind === 'empty' ? '' : styles.paper);

  return (
    <div className={styles.stage} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
      <button
        type="button"
        className={index === 0 ? `${styles.control} ${styles.hidden}` : styles.control}
        onClick={() => turnTo(index - 1)}
        disabled={index === 0}
        aria-label="Previous page"
      >
        ‹
      </button>

      <div
        className={closed ? `${styles.book} ${styles.closed}` : styles.book}
        style={{ '--page-ratio': pageRatio } as CSSProperties}
      >
        <div className={`${styles.slot} ${styles.left} ${paper(earlier.left)}`}>
          {renderFace(earlier.left)}
        </div>
        <div className={`${styles.slot} ${styles.right} ${paper(later.right)}`}>
          {renderFace(later.right)}
        </div>
        {turn && (
          <div
            className={`${styles.leaf} ${turn.to > turn.from ? styles.turnForward : styles.turnBack}`}
            onAnimationEnd={finishTurn}
            data-testid="page-turn"
          >
            <div className={`${styles.face} ${styles.paper}`}>{renderFace(earlier.right)}</div>
            <div className={`${styles.face} ${styles.back} ${styles.paper}`}>
              {renderFace(later.left)}
            </div>
          </div>
        )}
      </div>

      {/* One element for both roles, so keyboard focus stays put when "Next" becomes "Finish". */}
      <button
        type="button"
        className={atEnd ? `${styles.control} ${styles.finish}` : styles.control}
        onClick={atEnd ? onFinish : () => turnTo(index + 1)}
        aria-label={atEnd ? undefined : 'Next page'}
      >
        {atEnd ? 'Finish' : '›'}
      </button>

      <p className={styles.status} aria-live="polite">
        {viewLabel(story, index)}
      </p>
    </div>
  );
}
