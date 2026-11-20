import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { getStory, stories } from '../../content';
import { QuizResultSchema, SKILL_LABELS, encouragement, skillsPracticed } from '../../domain/quiz';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useProfile, useRequiredProfile } from '../profile/useProfile';
import styles from './ResultsScreen.module.css';

export function ResultsScreen() {
  const { storyId } = useParams();
  const { state } = useLocation();
  const { name } = useRequiredProfile();
  const { clear } = useProfile();
  const navigate = useNavigate();
  useDocumentTitle('Your score');

  const story = storyId === undefined ? undefined : getStory(storyId);
  if (!story) {
    return <Navigate to="/shelf" replace />;
  }
  // A pasted or bookmarked link has no router state (a refresh keeps it); the quiz is short, so retake it.
  const parsed = QuizResultSchema.safeParse(state);
  if (!parsed.success || parsed.data.total !== story.quiz.questions.length) {
    return <Navigate to={`/quiz/${story.id}`} replace />;
  }

  const result = parsed.data;
  const otherBook = stories.find((other) => other.id !== story.id);

  function startOver() {
    clear();
    navigate('/');
  }

  return (
    <main className={styles.screen}>
      <p className={styles.trophy} aria-hidden="true">
        {result.score === result.total ? '🏆' : '⭐'}
      </p>
      <h1 className={styles.score}>
        {name}, you got {result.score} of {result.total}!
      </h1>
      <p className={styles.cheer}>{encouragement(result)}</p>

      <h2 className={styles.skillsHeading}>Skills you practiced</h2>
      <ul className={styles.skills}>
        {skillsPracticed(story.quiz).map((skill) => (
          <li key={skill} className={styles.skill}>
            {SKILL_LABELS[skill]}
          </li>
        ))}
      </ul>

      <div className={styles.actions}>
        {otherBook && (
          <button
            type="button"
            className={styles.primary}
            onClick={() => navigate(`/read/${otherBook.id}`)}
          >
            Read the other book
          </button>
        )}
        <button type="button" className={styles.secondary} onClick={startOver}>
          Start over
        </button>
      </div>
    </main>
  );
}
