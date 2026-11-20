import { Navigate, useNavigate, useParams } from 'react-router';
import { Book } from '../components/Book';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePersonalizedStory } from '../hooks/usePersonalizedStory';
import styles from './ReaderScreen.module.css';

export function ReaderScreen() {
  const { storyId } = useParams();
  const story = usePersonalizedStory(storyId);
  const navigate = useNavigate();
  useDocumentTitle(story?.title);

  if (!story) {
    return <Navigate to="/shelf" replace />;
  }

  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <button type="button" className={styles.back} onClick={() => navigate('/shelf')}>
          ‹ Back to shelf
        </button>
        <h1 className={styles.title}>{story.title}</h1>
      </header>
      <div className={styles.bookArea}>
        <Book key={story.id} story={story} onFinish={() => navigate(`/quiz/${story.id}`)} />
      </div>
    </main>
  );
}
