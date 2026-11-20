import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { scoreQuiz } from '../../domain/quiz';
import { QuestionCard } from '../components/QuestionCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { usePersonalizedStory } from '../hooks/usePersonalizedStory';
import styles from './QuizScreen.module.css';

export function QuizScreen() {
  const { storyId } = useParams();
  const story = usePersonalizedStory(storyId);
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<number[]>([]);
  useDocumentTitle(story && `${story.title} quiz`);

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
    <main className={styles.screen}>
      <header className={styles.header}>
        <h1 className={styles.title}>{story.title} quiz</h1>
        <p className={styles.progress}>
          Question {answers.length + 1} of {total}
        </p>
      </header>
      <QuestionCard
        key={question.id}
        question={question}
        nextLabel={answers.length + 1 < total ? 'Next question' : 'See my score'}
        onNext={answer}
      />
    </main>
  );
}
