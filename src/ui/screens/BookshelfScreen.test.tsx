import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router';
import { describe, expect, it } from 'vitest';
import { renderAt } from '../../../tests/renderAt';
import { stories } from '../../content';
import { PROFILE_STORAGE_KEY } from '../profile/ProfileProvider';
import { RequireProfile } from '../RequireProfile';
import { BookshelfScreen } from './BookshelfScreen';

const routes = (
  <>
    <Route path="/" element={<p>Welcome</p>} />
    <Route element={<RequireProfile />}>
      <Route path="/shelf" element={<BookshelfScreen />} />
    </Route>
  </>
);

const [youngerBook, olderBook] = stories;

function highlightedBook() {
  return screen.getByText('Just right for you').closest('article');
}

describe('BookshelfScreen', () => {
  it('greets the child by name and shows every book', () => {
    renderAt('/shelf', routes, { profile: { name: 'Ava', age: 7, avatarId: 'red-panda' } });
    expect(
      screen.getByRole('heading', { level: 1, name: 'Pick your adventure, Ava.' }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(document.title).toBe('Your bookshelf · WonderTrail');
  });

  it('highlights the younger book for a 7-year-old', () => {
    renderAt('/shelf', routes, { profile: { name: 'Ava', age: 7, avatarId: 'red-panda' } });
    expect(screen.getAllByText('Just right for you')).toHaveLength(1);
    expect(highlightedBook()).toHaveTextContent(youngerBook!.title);
  });

  it('highlights the older book for a 10-year-old', () => {
    renderAt('/shelf', routes, { profile: { name: 'Ava', age: 10, avatarId: 'red-panda' } });
    expect(highlightedBook()).toHaveTextContent(olderBook!.title);
  });

  it('opens any book, highlighted or not', async () => {
    renderAt('/shelf', routes, { profile: { name: 'Ava', age: 7, avatarId: 'red-panda' } });
    await userEvent.click(screen.getByRole('button', { name: `Open ${olderBook!.title}` }));
    expect(screen.getByTestId('location')).toHaveTextContent(`/read/${olderBook!.id}`);
  });

  it('shows who is reading in the header', () => {
    renderAt('/shelf', routes, { profile: { name: 'Ava', age: 7, avatarId: 'red-panda' } });
    expect(screen.getByRole('button', { name: 'Not you? Start over' })).toHaveTextContent(
      'Ava, age 7',
    );
  });

  it('starts over by clearing the profile', async () => {
    renderAt('/shelf', routes, { profile: { name: 'Ava', age: 7, avatarId: 'red-panda' } });
    await userEvent.click(screen.getByRole('button', { name: 'Not you? Start over' }));
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    expect(sessionStorage.getItem(PROFILE_STORAGE_KEY)).toBeNull();
  });
});
