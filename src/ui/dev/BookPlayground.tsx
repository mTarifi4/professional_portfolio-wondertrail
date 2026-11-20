import { useMemo, useState } from 'react';
import { stories } from '../../content';
import { WORST_CASE_NAME, personalize } from '../../domain/personalize';
import { Book } from '../components/Book';
import { useDebug } from '../hooks/useDebug';
import styles from './Playground.module.css';

const SAMPLE_NAME = 'Ava';

/** One story in the Book, outside the app flow. `&debug=1` uses the worst-case name. */
export function BookPlayground() {
  const debug = useDebug();
  const [storyId, setStoryId] = useState(stories[0]?.id ?? '');
  const [finished, setFinished] = useState(false);
  const readerName = debug ? WORST_CASE_NAME : SAMPLE_NAME;
  const story = useMemo(() => {
    const selected = stories.find((s) => s.id === storyId);
    return selected && personalize(selected, { name: readerName });
  }, [storyId, readerName]);

  return (
    <main className={styles.bookPlayground}>
      <header className={styles.controls}>
        <h1 className={styles.heading}>Book playground</h1>
        <label className={styles.control}>
          Story
          <select
            value={storyId}
            onChange={(event) => {
              setStoryId(event.target.value);
              setFinished(false);
            }}
          >
            {stories.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.ageRange.min}–{s.ageRange.max})
              </option>
            ))}
          </select>
        </label>
        {finished && <p className={styles.hint}>Finish pressed.</p>}
      </header>
      <div className={styles.bookArea}>
        {story && (
          <Book
            key={story.id}
            story={story}
            readerName={readerName}
            onFinish={() => setFinished(true)}
          />
        )}
      </div>
    </main>
  );
}
