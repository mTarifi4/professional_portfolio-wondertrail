import { useMemo, useState } from 'react';
import { stories } from '../../content';
import { WORST_CASE_NAME, personalize } from '../../domain/personalize';
import { NAME_MAX_LENGTH } from '../../domain/profile';
import { PageView } from '../components/PageView';
import { useDebug } from '../hooks/useDebug';
import styles from './Playground.module.css';

const MIN_WIDTH = 300;
const MAX_WIDTH = 1000;
const DEFAULT_WIDTH = 450;

/** Every page of every story at an adjustable width, to check bubble text fit by eye. */
export function PagePlayground() {
  const debug = useDebug();
  const [name, setName] = useState(WORST_CASE_NAME);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const personalized = useMemo(() => stories.map((story) => personalize(story, { name })), [name]);

  return (
    <main className={styles.playground}>
      <header className={styles.controls}>
        <h1 className={styles.heading}>Page playground</h1>
        <label className={styles.control}>
          Name
          <input
            value={name}
            maxLength={NAME_MAX_LENGTH}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className={styles.control}>
          Page width: {width} px
          <input
            type="range"
            min={MIN_WIDTH}
            max={MAX_WIDTH}
            value={width}
            onChange={(event) => setWidth(Number(event.target.value))}
          />
        </label>
        <p className={styles.hint}>Add &debug=1 to the URL to outline bubble boxes.</p>
      </header>
      {personalized.map((story) => (
        <section key={story.id}>
          <h2>{story.title}</h2>
          <div className={styles.panels}>
            {story.pages.map((page) => (
              <figure key={page.id} className={styles.figure} style={{ width }}>
                <PageView page={page} debug={debug} />
                <figcaption>{page.id}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
