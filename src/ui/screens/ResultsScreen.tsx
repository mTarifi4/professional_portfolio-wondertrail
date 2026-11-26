import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { getStory, stories } from '../../content';
import { QuizResultSchema, SKILL_LABELS, encouragement, skillsPracticed } from '../../domain/quiz';
import { Icon } from '../components/Icon';
import { SiteHeader } from '../components/SiteHeader';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useReaderName } from '../hooks/useReaderName';
import { useProfile } from '../profile/useProfile';
import styles from './ResultsScreen.module.css';

export function ResultsScreen() {
  const { storyId } = useParams();
  const { state } = useLocation();
  const readerName = useReaderName();
  const { clear } = useProfile();
  const navigate = useNavigate();
  useDocumentTitle('Your story results');

  const story = storyId === undefined ? undefined : getStory(storyId);
  if (!story) {
    return <Navigate to="/shelf" replace />;
  }
  // A pasted or bookmarked link has no router state (a refresh keeps it); the quiz is short, so
  // retake it.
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
    <div className={styles.screen}>
      <SiteHeader>
        <span className={styles.storyName}>{story.title}</span>
      </SiteHeader>
      <main className={styles.content}>
        <div className={styles.art} aria-hidden="true">
          <span className={styles.sparkle}>
            <Icon name="sparkle" size={24} />
          </span>
          <span className={styles.star}>
            <Icon name="star" size={19} />
          </span>
          <span className={styles.medal}>
            <Icon name="book" size={47} />
          </span>
        </div>
        <p className={styles.eyebrow}>The end… for now</p>
        <h1 className={styles.title}>
          {readerName}, you got{' '}
          <span className={styles.score}>
            {result.score} of {result.total}!
          </span>
        </h1>
        <p className={styles.message}>{encouragement(result)}</p>

        <section className={styles.skills} aria-labelledby="skills-heading">
          <h2 id="skills-heading" className={styles.skillsHeading}>
            <Icon name="sparkle" size={17} /> Skills you practiced
          </h2>
          <ul className={styles.skillList}>
            {skillsPracticed(story.quiz).map((skill) => (
              <li key={skill} className={styles.skill}>
                <Icon name="check" size={14} /> {SKILL_LABELS[skill]}
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.actions}>
          {otherBook && (
            <button
              type="button"
              className={styles.primary}
              onClick={() => navigate(`/read/${otherBook.id}`)}
            >
              Read the other book <Icon name="arrow-right" size={19} />
            </button>
          )}
          <button type="button" className={styles.secondary} onClick={startOver}>
            <Icon name="restart" size={17} /> Start over
          </button>
        </div>
        <p className={styles.footnote}>Your next adventure is waiting on the shelf.</p>
      </main>
    </div>
  );
}
