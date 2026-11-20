import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { scoreQuiz } from '../../domain/quiz';
import { Icon } from '../components/Icon';
import { QuestionCard } from '../components/QuestionCard';
import { SiteHeader } from '../components/SiteHeader';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePersonalizedStory } from '../hooks/usePersonalizedStory';
import { useReaderName } from '../hooks/useReaderName';
import styles from './QuizScreen.module.css';

export function QuizScreen() {
  const { storyId } = useParams();
  const story = usePersonalizedStory(storyId);
  const readerName = useReaderName();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<number[]>([]);
  useDocumentTitle('Story quiz');

  if (!story) {
    return <Navigate to="/shelf" replace />;
  }

  const { id, quiz } = story;
  const total = quiz.questions.length;
  const question = quiz.questions[answers.length];
  if (!question) {
    // Unreachable: the last answer navigates away instead of being stored.
    return null;
  }

  function answer(answerIndex: number) {
    const next = [...answers, answerIndex];
    if (next.length < total) {
      setAnswers(next);
    } else {
      navigate(`/results/${id}`, { state: scoreQuiz(quiz, next) });
    }
  }

  return (
    <div className={styles.screen}>
      <SiteHeader>
        <span className={styles.storyName}>{story.title}</span>
      </SiteHeader>
      <main className={styles.content}>
        <div className={styles.progressRow}>
          <span className={styles.eyebrow}>Story time check-in</span>
          <span className={styles.count}>
            Question {answers.length + 1} <span>of {total}</span>
          </span>
        </div>
        <div className={styles.track} aria-hidden="true">
          {quiz.questions.map((item, index) => (
            <span key={item.id} className={index <= answers.length ? styles.filled : undefined} />
          ))}
        </div>
        <QuestionCard
          key={question.id}
          question={question}
          nextLabel={answers.length + 1 < total ? 'Next question' : 'See my results'}
          onNext={answer}
        />
        <p className={styles.note}>
          <Icon name="sparkle" size={15} /> You’re doing great, {readerName}.
        </p>
      </main>
    </div>
  );
}
