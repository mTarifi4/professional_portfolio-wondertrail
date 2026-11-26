import { Navigate, useNavigate, useParams } from 'react-router';
import { Book } from '../components/Book';
import { Icon } from '../components/Icon';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePersonalizedStory } from '../hooks/usePersonalizedStory';
import { useReaderName } from '../hooks/useReaderName';
import { useRequiredProfile } from '../profile/useProfile';
import styles from './ReaderScreen.module.css';

/** The dark reading room around the book. */
export function ReaderScreen() {
  const { storyId } = useParams();
  const story = usePersonalizedStory(storyId);
  const readerName = useReaderName();
  const { age } = useRequiredProfile();
  const navigate = useNavigate();
  useDocumentTitle(story?.title);

  if (!story) {
    return <Navigate to="/shelf" replace />;
  }

  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <button type="button" className={styles.back} onClick={() => navigate('/shelf')}>
          <Icon name="arrow-left" size={18} /> Bookshelf
        </button>
        <h1 className={styles.title}>{story.title}</h1>
        <span className={styles.reader}>
          {readerName} · age {age}
        </span>
      </header>
      <main className={styles.room}>
        <Book
          key={story.id}
          story={story}
          readerName={readerName}
          onFinish={() => navigate(`/quiz/${story.id}`)}
        />
      </main>
    </div>
  );
}
