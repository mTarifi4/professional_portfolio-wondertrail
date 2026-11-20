import { useEffect, useRef, useState } from 'react';
import { isCorrect } from '../../domain/quiz';
import type { QuizQuestion } from '../../domain/story';
import styles from './QuestionCard.module.css';

interface QuestionCardProps {
  question: QuizQuestion;
  /** Label for the button after answering, e.g. "Next question" or "See my score". */
  nextLabel: string;
  onNext: (answerIndex: number) => void;
}

type OptionState = 'idle' | 'chosen-correct' | 'chosen-wrong' | 'correct' | 'locked';

function optionState(question: QuizQuestion, index: number, chosen: number | null): OptionState {
  if (chosen === null) return 'idle';
  if (index === chosen) return isCorrect(question, index) ? 'chosen-correct' : 'chosen-wrong';
  return isCorrect(question, index) ? 'correct' : 'locked';
}

const MARKS: Partial<Record<OptionState, string>> = {
  'chosen-correct': '✓',
  'chosen-wrong': '✗',
  correct: '✓',
};

/** One question, one attempt: after a tap the options lock and the answer is explained. */
export function QuestionCard({ question, nextLabel, onNext }: QuestionCardProps) {
  const [chosen, setChosen] = useState<number | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const answered = chosen !== null;

  // The tapped option becomes disabled and drops focus; hand it to "Next" for keyboard users.
  useEffect(() => {
    if (answered) nextRef.current?.focus();
  }, [answered]);

  return (
    <section className={styles.card} aria-labelledby={`${question.id}-prompt`}>
      <h2 id={`${question.id}-prompt`} className={styles.prompt}>
        {question.prompt}
      </h2>
      <ul className={styles.options}>
        {question.options.map((option, index) => {
          const state = optionState(question, index, chosen);
          const mark = MARKS[state];
          return (
            // The option list is fixed for a question, and texts are not guaranteed unique.
            <li key={index}>
              <button
                type="button"
                className={`${styles.option} ${styles[state] ?? ''}`}
                onClick={() => setChosen(index)}
                disabled={answered}
              >
                <span>{option}</span>
                {mark && (
                  <span className={styles.mark} aria-hidden="true">
                    {mark}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <div className={styles.feedback} role="status">
          <p className={styles.verdict}>
            {isCorrect(question, chosen)
              ? '✓ Correct!'
              : `✗ Not quite. The answer is “${question.options[question.correctIndex]}”.`}
          </p>
          <p className={styles.explanation}>{question.explanation}</p>
          <button
            ref={nextRef}
            type="button"
            className={styles.next}
            onClick={() => onNext(chosen)}
          >
            {nextLabel}
          </button>
        </div>
      )}
    </section>
  );
}
