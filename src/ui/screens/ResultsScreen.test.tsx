import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../../tests/renderAt';
import { stories } from '../../content';
import { SKILL_LABELS, skillsPracticed } from '../../domain/quiz';
import { PROFILE_STORAGE_KEY } from '../profile/ProfileProvider';
import { RequireProfile } from '../RequireProfile';
import { ResultsScreen } from './ResultsScreen';

const routes = (
  <>
    <Route path="/" element={<p>Welcome</p>} />
    <Route element={<RequireProfile />}>
      <Route path="/shelf" element={<p>Shelf</p>} />
      <Route path="/read/:storyId" element={<p>Reader</p>} />
      <Route path="/quiz/:storyId" element={<p>Quiz</p>} />
      <Route path="/results/:storyId" element={<ResultsScreen />} />
    </Route>
  </>
);
const profile = { name: 'Ava', age: 7, avatarId: 'red-panda' };
const [story, otherStory] = stories;
const result = { answers: [0, 1, 0], score: 2, total: 3 };

function renderResults(state: unknown) {
  renderAt(`/results/${story!.id}`, routes, { profile, state });
}

describe('ResultsScreen', () => {
  it('shows the score with the child’s name and a cheer', () => {
    renderResults(result);
    expect(screen.getByRole('heading', { name: 'Ava, you got 2 of 3!' })).toBeInTheDocument();
    expect(screen.getByText('Great reading! You really paid attention.')).toBeInTheDocument();
    expect(document.title).toBe('Your score · WonderTrail');
  });

  it('lists the skills practiced', () => {
    renderResults(result);
    const labels = skillsPracticed(story!.quiz).map((skill) => SKILL_LABELS[skill]);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(labels);
  });

  it('offers the other book', async () => {
    renderResults(result);
    await userEvent.click(screen.getByRole('button', { name: 'Read the other book' }));
    expect(screen.getByTestId('location')).toHaveTextContent(`/read/${otherStory!.id}`);
  });

  it('starts over by clearing the profile', async () => {
    renderResults(result);
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    expect(sessionStorage.getItem(PROFILE_STORAGE_KEY)).toBeNull();
  });

  it.each([
    ['no state, e.g. from a pasted link', undefined],
    ['a malformed result', { score: 'lots' }],
    ['a result for a different quiz length', { answers: [0, 0], score: 1, total: 2 }],
  ])('sends %s back to the quiz', (_, state) => {
    renderResults(state);
    expect(screen.getByText('Quiz')).toBeInTheDocument();
  });

  it('sends an unknown story back to the shelf', () => {
    renderAt('/results/nope', routes, { profile, state: result });
    expect(screen.getByText('Shelf')).toBeInTheDocument();
  });
});
