import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../../tests/renderAt';
import { stories } from '../../content';
import { RequireProfile } from '../RequireProfile';
import { ReaderScreen } from './ReaderScreen';

const routes = (
  <Route element={<RequireProfile />}>
    <Route path="/shelf" element={<p>Shelf</p>} />
    <Route path="/read/:storyId" element={<ReaderScreen />} />
    <Route path="/quiz/:storyId" element={<p>Quiz</p>} />
  </Route>
);
const profile = { name: 'Ava', age: 7, avatarId: 'red-panda' };
const story = stories[0]!;

describe('ReaderScreen', () => {
  it('opens the book on its cover', () => {
    renderAt(`/read/${story.id}`, routes, { profile });
    expect(screen.getByRole('heading', { name: story.title })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: story.cover.alt })).toBeInTheDocument();
    expect(document.title).toBe(`${story.title} · WonderTrail`);
  });

  it('sends an unknown story back to the shelf', () => {
    renderAt('/read/nope', routes, { profile });
    expect(screen.getByText('Shelf')).toBeInTheDocument();
  });

  it('goes back to the shelf', async () => {
    renderAt(`/read/${story.id}`, routes, { profile });
    await userEvent.click(screen.getByRole('button', { name: '‹ Back to shelf' }));
    expect(screen.getByText('Shelf')).toBeInTheDocument();
  });

  it('goes to the quiz after the last page', async () => {
    renderAt(`/read/${story.id}`, routes, { profile });
    for (let spread = 0; spread < Math.ceil(story.pages.length / 2); spread++) {
      await userEvent.keyboard('{ArrowRight}');
      fireEvent.animationEnd(screen.getByTestId('page-turn'));
    }
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(screen.getByTestId('location')).toHaveTextContent(`/quiz/${story.id}`);
  });
});
