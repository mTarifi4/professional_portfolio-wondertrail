import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { QuizQuestion } from '../../domain/story';
import { QuestionCard } from './QuestionCard';

const question: QuizQuestion = {
  id: 'q1',
  prompt: 'What did Ava find?',
  options: ['A seed', 'A rock', 'A shell'],
  correctIndex: 0,
  skill: 'vocabulary',
  explanation: 'Ava found a seed on page 2.',
};

function renderCard(onNext = vi.fn()) {
  render(<QuestionCard question={question} nextLabel="Next question" onNext={onNext} />);
  return onNext;
}

const option = (name: string) => screen.getByRole('button', { name: new RegExp(name) });
const next = () => screen.getByRole('button', { name: 'Next question' });

describe('QuestionCard', () => {
  it('shows the skill, the prompt and every option, with no feedback yet', () => {
    renderCard();
    expect(screen.getByText('New words')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'What did Ava find?' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('keeps the continue button disabled until an answer is chosen', () => {
    renderCard();
    expect(next()).toBeDisabled();
  });

  it('locks every option after one tap', async () => {
    renderCard();
    await userEvent.click(option('A rock'));
    for (const name of ['A seed', 'A rock', 'A shell']) {
      expect(option(name)).toBeDisabled();
    }
  });

  it('confirms a correct answer in words, not just colour', async () => {
    renderCard();
    await userEvent.click(option('A seed'));
    expect(screen.getByRole('status')).toHaveTextContent('That’s right!');
    expect(screen.getByText('Ava found a seed on page 2.')).toBeInTheDocument();
  });

  it('marks a wrong answer and names the right one', async () => {
    renderCard();
    await userEvent.click(option('A shell'));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Not quite — here’s the answer.Correct answer: A seed',
    );
    expect(option('A shell').className).toMatch(/wrong/);
    expect(option('A seed').className).toMatch(/correct/);
  });

  it('moves focus to the continue button and reports the chosen answer', async () => {
    const onNext = renderCard();
    await userEvent.click(option('A rock'));
    expect(next()).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(onNext).toHaveBeenCalledWith(1);
  });
});
