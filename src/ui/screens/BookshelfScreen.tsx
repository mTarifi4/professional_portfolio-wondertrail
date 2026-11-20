import { useNavigate } from 'react-router';
import { stories } from '../../content';
import type { Story } from '../../domain/story';
import { BookCover } from '../components/BookCover';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProfile, useRequiredProfile } from '../profile/useProfile';
import styles from './BookshelfScreen.module.css';

function isForAge(story: Story, age: number): boolean {
  return story.ageRange.min <= age && age <= story.ageRange.max;
}

export function BookshelfScreen() {
  const profile = useRequiredProfile();
  const { clear } = useProfile();
  const navigate = useNavigate();
  useDocumentTitle('Pick a book');

  function startOver() {
    clear();
    navigate('/');
  }

  return (
    <main className={styles.screen}>
      <h1 className={styles.greeting}>Hi {profile.name}!</h1>
      <p className={styles.prompt}>Pick a book to read</p>
      <ul className={styles.shelf}>
        {stories.map((story) => (
          <li key={story.id} className={styles.slot}>
            <BookCover
              story={story}
              highlighted={isForAge(story, profile.age)}
              onOpen={() => navigate(`/read/${story.id}`)}
            />
          </li>
        ))}
      </ul>
      <button type="button" className={styles.startOver} onClick={startOver}>
        Not you? Start over
      </button>
    </main>
  );
}
