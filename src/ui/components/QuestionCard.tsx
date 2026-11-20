import { useEffect, useRef, useState } from 'react';
import { SKILL_LABELS, isCorrect } from '../../domain/quiz';
import type { QuizQuestion } from '../../domain/story';
import { Icon } from './Icon';
import styles from './QuestionCard.module.css';

interface QuestionCardProps {
  question: QuizQuestion;
  /** Label for the continue button, e.g. "Next question" or "See my results". */
  nextLabel: string;
  onNext: (answerIndex: number) => void;
}

type OptionState = 'idle' | 'correct' | 'wrong';

function optionState(question: QuizQuestion, index: number, chosen: number | null): OptionState {
  if (chosen === null) return 'idle';
  if (isCorrect(question, index)) return 'correct';
  return index === chosen ? 'wrong' : 'idle';
}

const letter = (index: number) => String.fromCharCode('A'.charCodeAt(0) + index);

/** One question, one attempt: after a tap the options lock and the answer is explained. */
export function QuestionCard({ question, nextLabel, onNext }: QuestionCardProps) {
  const [chosen, setChosen] = useState<number | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const answered = chosen !== null;
  const right = answered && isCorrect(question, chosen);

  // The tapped option becomes disabled and drops focus; hand it to the continue button.
  useEffect(() => {
    if (answered) nextRef.current?.focus();
  }, [answered]);

  return (
    <section className={styles.card} aria-labelledby={`${question.id}-prompt`}>
      <p className={styles.skill}>
        <Icon name="question" size={15} /> {SKILL_LABELS[question.skill]}
      </p>
      <h1 id={`${question.id}-prompt`} className={styles.prompt}>
        {question.prompt}
      </h1>
      <p className={styles.helper}>Choose one answer. You get one try!</p>
      <ul className={styles.options}>
        {question.options.map((option, index) => {
          const state = optionState(question, index, chosen);
          return (
            // The option list is fixed for a question, and texts are not guaranteed unique.
            <li key={index}>
              <button
                type="button"
                className={`${styles.option} ${styles[state] ?? ''}`}
                onClick={() => setChosen(index)}
                disabled={answered}
              >
                <span className={styles.letter} aria-hidden="true">
                  {letter(index)}
                </span>
                <span className={styles.optionText}>{option}</span>
                {state === 'correct' && <Icon name="check-circle" size={21} />}
                {state === 'wrong' && <Icon name="cross-circle" size={21} />}
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <div className={right ? styles.feedbackRight : styles.feedbackWrong} role="status">
          <p className={styles.verdict}>
            <Icon name={right ? 'check-circle' : 'cross-circle'} size={21} />
            {right ? 'That’s right!' : 'Not quite — here’s the answer.'}
          </p>
          <p className={styles.answer}>
            Correct answer: <strong>{question.options[question.correctIndex]}</strong>
          </p>
          <p className={styles.explanation}>{question.explanation}</p>
        </div>
      )}
      <button
        ref={nextRef}
        type="button"
        className={styles.next}
        disabled={!answered}
        onClick={() => {
          if (answered) onNext(chosen);
        }}
      >
        {nextLabel} <Icon name="arrow-right" size={19} />
      </button>
    </section>
  );
}
