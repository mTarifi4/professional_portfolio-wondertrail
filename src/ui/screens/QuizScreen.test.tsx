import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../../tests/renderAt';
import { stories } from '../../content';
import { RequireProfile } from '../RequireProfile';
import { QuizScreen } from './QuizScreen';

const routes = (
  <Route element={<RequireProfile />}>
    <Route path="/shelf" element={<p>Shelf</p>} />
    <Route path="/quiz/:storyId" element={<QuizScreen />} />
    <Route path="/results/:storyId" element={<p>Results</p>} />
  </Route>
);
const profile = { name: 'Ava', age: 7, avatarId: 'red-panda' };
const story = stories[0]!;
const { questions } = story.quiz;

async function answerWith(optionIndex: (correctIndex: number) => number) {
  for (const question of questions) {
    const options = screen.getAllByRole('listitem').map((item) => item.querySelector('button')!);
    await userEvent.click(options[optionIndex(question.correctIndex)]!);
    await userEvent.click(screen.getByRole('button', { name: /Next question|See my results/ }));
  }
}

describe('QuizScreen', () => {
  it('shows the first question with progress', () => {
    renderAt(`/quiz/${story.id}`, routes, { profile });
    expect(screen.getByText(/Question 1/)).toHaveTextContent(`Question 1 of ${questions.length}`);
    expect(document.title).toBe('Story quiz · WonderTrail');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      questions[0]!.prompt.replaceAll('{{name}}', 'Ava'),
    );
  });

  it('sends an unknown story back to the shelf', () => {
    renderAt('/quiz/nope', routes, { profile });
    expect(screen.getByText('Shelf')).toBeInTheDocument();
  });

  it('advances one question at a time', async () => {
    renderAt(`/quiz/${story.id}`, routes, { profile });
    await userEvent.click(screen.getAllByRole('listitem')[0]!.querySelector('button')!);
    await userEvent.click(screen.getByRole('button', { name: 'Next question' }));
    expect(screen.getByText(/Question 2/)).toHaveTextContent(`Question 2 of ${questions.length}`);
  });

  it('goes to results with a perfect score after three right answers', async () => {
    renderAt(`/quiz/${story.id}`, routes, { profile });
    await answerWith((correct) => correct);

    const location = screen.getByTestId('location');
    expect(location).toHaveTextContent(`/results/${story.id}`);
    expect(JSON.parse(location.dataset.state ?? 'null')).toEqual({
      answers: questions.map((q) => q.correctIndex),
      score: 3,
      total: 3,
    });
  });

  it('scores zero when every answer is wrong', async () => {
    renderAt(`/quiz/${story.id}`, routes, { profile });
    await answerWith((correct) => (correct === 0 ? 1 : 0));

    const state = JSON.parse(screen.getByTestId('location').dataset.state ?? 'null');
    expect(state.score).toBe(0);
  });
});
