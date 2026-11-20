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

const option = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });

describe('QuestionCard', () => {
  it('shows the prompt and every option, with no feedback yet', () => {
    renderCard();
    expect(screen.getByRole('heading', { name: 'What did Ava find?' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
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
    expect(screen.getByRole('status')).toHaveTextContent('✓ Correct!');
    expect(screen.getByText('Ava found a seed on page 2.')).toBeInTheDocument();
  });

  it('marks a wrong answer and still reveals the right one', async () => {
    renderCard();
    await userEvent.click(option('A shell'));
    expect(screen.getByRole('status')).toHaveTextContent('✗ Not quite. The answer is “A seed”.');
    expect(option('A shell').className).toMatch(/chosen-wrong/);
    expect(option('A seed').className).toMatch(/correct/);
    expect(option('A seed')).toHaveTextContent('✓');
  });

  it('moves focus to Next and reports the chosen answer', async () => {
    const onNext = renderCard();
    await userEvent.click(option('A rock'));
    const next = screen.getByRole('button', { name: 'Next question' });
    expect(next).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(onNext).toHaveBeenCalledWith(1);
  });
});
