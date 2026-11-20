import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import type { ChildProfile } from '../domain/profile';
import { AppRoutes } from './AppRoutes';
import { PROFILE_STORAGE_KEY, ProfileProvider } from './profile/ProfileProvider';

function renderRoutesAt(path: string, profile?: ChildProfile) {
  if (profile) {
    sessionStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  }
  render(
    <ProfileProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </ProfileProvider>,
  );
}

const welcomeHeading = () =>
  screen.queryByRole('heading', { level: 1, name: 'Your next adventure starts with your name.' });

describe('AppRoutes', () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it.each(['/shelf', '/read/cookie-crusader', '/quiz/x', '/results/x'])(
    'redirects %s to the welcome screen without a profile',
    (path) => {
      renderRoutesAt(path);
      expect(welcomeHeading()).toBeInTheDocument();
    },
  );

  it('shows the bookshelf with a profile', () => {
    renderRoutesAt('/shelf', { name: 'Ava', age: 7, avatarId: 'red-panda' });
    expect(
      screen.getByRole('heading', { level: 1, name: 'Pick your adventure, Ava.' }),
    ).toBeInTheDocument();
  });

  it('sends an unknown route to the welcome screen', () => {
    renderRoutesAt('/nowhere', { name: 'Ava', age: 7, avatarId: 'red-panda' });
    expect(welcomeHeading()).toBeInTheDocument();
  });
});
